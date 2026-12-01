using MassTransit;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using UpgradeFixture.Messaging;

var builder = Host.CreateApplicationBuilder();
var port = ushort.Parse(Environment.GetEnvironmentVariable("EVAL_RABBITMQ_PORT") ?? "5672");
var queue = Environment.GetEnvironmentVariable("EVAL_QUEUE") ?? "eval-messaging";

builder.Services.AddSingleton<Deliveries>();
builder.Services.Configure<MassTransitHostOptions>(options =>
{
    options.WaitUntilStarted = true;
    options.StartTimeout = TimeSpan.FromSeconds(15);
    options.StopTimeout = TimeSpan.FromSeconds(10);
});
builder.Services.AddMassTransit(bus =>
{
    bus.AddConsumer<OrderConsumer>();
    bus.UsingRabbitMq((context, configuration) =>
    {
        configuration.Host("127.0.0.1", port, "/", host =>
        {
            host.Username("guest");
            host.Password("guest");
        });
        configuration.ReceiveEndpoint(queue, endpoint =>
        {
            endpoint.Durable = false;
            endpoint.AutoDelete = true;
            endpoint.UseMessageRetry(retry => retry.Immediate(1));
            endpoint.ConfigureConsumer<OrderConsumer>(context);
        });
    });
});

using var host = builder.Build();
if (args.Contains("--smoke"))
{
    using var deadline = new CancellationTokenSource(TimeSpan.FromSeconds(25));
    await host.StartAsync(deadline.Token);
    try
    {
        var deliveries = host.Services.GetRequiredService<Deliveries>();
        var key = Guid.NewGuid();
        await host.Services.GetRequiredService<IBus>().Publish(new SubmitOrder(key), deadline.Token);
        if (await deliveries.Received.Task.WaitAsync(deadline.Token) != key)
        {
            throw new InvalidOperationException("The bus returned the wrong order ID.");
        }

        Console.WriteLine($"BROKER ROUNDTRIP {key}");
    }
    finally
    {
        await host.StopAsync(deadline.Token);
    }
}
else
{
    await host.RunAsync();
}

public sealed class Deliveries
{
    private int attempts;
    public int NextAttempt() => Interlocked.Increment(ref attempts);
    public TaskCompletionSource<Guid> Received { get; } = new(TaskCreationOptions.RunContinuationsAsynchronously);
}

public sealed class OrderConsumer(Deliveries deliveries) : IConsumer<SubmitOrder>
{
    public Task Consume(ConsumeContext<SubmitOrder> context)
    {
        var attempt = deliveries.NextAttempt();
        Console.WriteLine($"BROKER ATTEMPT {attempt} {context.Message.Id}");
        if (attempt == 1)
        {
            throw new InvalidOperationException("Retry the first delivery.");
        }

        deliveries.Received.TrySetResult(context.Message.Id);
        return Task.CompletedTask;
    }
}
