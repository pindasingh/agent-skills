using System.Text.Json;
using Xunit;

public class OrderContractTests
{
    [Fact]
    public void WebDefaultsPreserveOrderContract()
    {
        var json = JsonSerializer.Serialize(new Order("42", 12.50m), new JsonSerializerOptions(JsonSerializerDefaults.Web));
        Assert.Equal("""{"id":"42","total":12.50}""", json);
    }
}
