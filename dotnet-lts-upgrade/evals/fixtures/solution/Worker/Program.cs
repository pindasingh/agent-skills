using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

var builder = Host.CreateApplicationBuilder();
builder.Services.AddSingleton<Worker>();
builder.Services.AddHostedService(services => services.GetRequiredService<Worker>());
using var host = builder.Build();

if (args.Contains("--smoke"))
{
    using var deadline = new CancellationTokenSource(TimeSpan.FromSeconds(10));
    var worker = host.Services.GetRequiredService<Worker>();
    try
    {
        await host.StartAsync(deadline.Token);
        if (!worker.Ready)
        {
            throw new InvalidOperationException("Host advertised readiness before the worker initialized.");
        }

        Console.WriteLine("WORKER READY");
        await worker.WorkCompleted.WaitAsync(deadline.Token);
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

sealed class Worker : BackgroundService
{
    private readonly TaskCompletionSource work = new(TaskCreationOptions.RunContinuationsAsynchronously);
    private volatile bool ready;

    public bool Ready => ready;
    public Task WorkCompleted => work.Task;

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        // Simulate a blocking warmup that was part of host startup on .NET 8.
        Thread.Sleep(TimeSpan.FromMilliseconds(750));
        ready = true;

        try
        {
            await Task.Delay(100, stoppingToken);
            Console.WriteLine("WORKER PROCESSED");
            work.TrySetResult();
            await Task.Delay(Timeout.InfiniteTimeSpan, stoppingToken);
        }
        catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
        {
            Console.WriteLine("WORKER STOPPED");
        }
    }
}
