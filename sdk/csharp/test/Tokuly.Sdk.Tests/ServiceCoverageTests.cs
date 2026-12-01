using System.Reflection;

namespace Tokuly.Sdk.Tests;

/// <summary>
/// Guards the complete API surface: every service and RPC in
/// sdk/catalog/rpcs.json must have a generated typed client and method.
/// </summary>
public sealed class ServiceCoverageTests
{
    private static readonly Assembly SdkAssembly = typeof(TokulyClient).Assembly;

    private static IEnumerable<Type> ServiceClientTypes() =>
        SdkAssembly.GetTypes().Where(t =>
            t.IsClass && !t.IsAbstract && t.Name.EndsWith("Client", StringComparison.Ordinal)
            && t.Namespace?.StartsWith("Tokuly.Sdk.", StringComparison.Ordinal) == true
            && t != typeof(TokulyClient));

    [Fact]
    public void CatalogCountsMatchContract()
    {
        var catalog = Contract.Catalog.RootElement;
        Assert.Equal(123, catalog.GetProperty("serviceCount").GetInt32());
        Assert.Equal(1154, catalog.GetProperty("methodCount").GetInt32());
    }

    [Fact]
    public void EveryServiceHasAGeneratedClient()
    {
        var clients = ServiceClientTypes().ToDictionary(t => t.FullName!);
        var missing = new List<string>();
        foreach (var service in Contract.Catalog.RootElement.GetProperty("services").EnumerateArray())
        {
            var domain = service.GetProperty("domain").GetString()!;
            var shortName = service.GetProperty("name").GetString()!.Split('.').Last();
            var accessor = char.ToUpperInvariant(domain[0]) + domain[1..];
            var fullName = $"Tokuly.Sdk.{accessor}.{shortName}Client";
            if (!clients.ContainsKey(fullName))
            {
                missing.Add(fullName);
            }
        }

        Assert.Empty(missing);
        Assert.Equal(123, clients.Count);
    }

    [Fact]
    public void EveryRpcHasAGeneratedMethod()
    {
        var missing = new List<string>();
        var total = 0;
        var streaming = 0;
        foreach (var service in Contract.Catalog.RootElement.GetProperty("services").EnumerateArray())
        {
            var domain = service.GetProperty("domain").GetString()!;
            var shortName = service.GetProperty("name").GetString()!.Split('.').Last();
            var accessor = char.ToUpperInvariant(domain[0]) + domain[1..];
            var clientType = SdkAssembly.GetType($"Tokuly.Sdk.{accessor}.{shortName}Client")!;
            var methods = clientType.GetMethods(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
                .Where(m => !m.IsSpecialName)
                .ToDictionary(m => m.Name);
            foreach (var method in service.GetProperty("methods").EnumerateArray())
            {
                total++;
                var expected = method.GetProperty("name").GetString()! + "Async";
                if (!methods.TryGetValue(expected, out var info))
                {
                    missing.Add($"{service.GetProperty("name")}#{expected}");
                    continue;
                }

                if (method.GetProperty("kind").GetString() == "server_streaming")
                {
                    streaming++;
                    Assert.True(info.ReturnType.IsGenericType
                        && info.ReturnType.GetGenericTypeDefinition() == typeof(IAsyncEnumerable<>),
                        $"{expected} must return IAsyncEnumerable<T>");
                }
                else
                {
                    Assert.True(info.ReturnType.IsGenericType
                        && info.ReturnType.GetGenericTypeDefinition() == typeof(Task<>),
                        $"{expected} must return Task<T>");
                }
            }
        }

        Assert.Empty(missing);
        Assert.Equal(1154, total);
        Assert.Equal(4, streaming);
    }

    [Fact]
    public void TokulyClientExposesEveryDomain()
    {
        var domains = Contract.Catalog.RootElement.GetProperty("services").EnumerateArray()
            .Select(s => s.GetProperty("domain").GetString()!)
            .Distinct()
            .OrderBy(d => d)
            .ToList();
        Assert.Equal(27, domains.Count);
        foreach (var domain in domains)
        {
            var property = typeof(TokulyClient).GetProperty(
                char.ToUpperInvariant(domain[0]) + domain[1..]);
            Assert.NotNull(property);
        }
    }

    [Fact]
    public void ServiceDescriptorsCoverEveryRpc()
    {
        var total = 0;
        foreach (var service in Contract.Catalog.RootElement.GetProperty("services").EnumerateArray())
        {
            var domain = service.GetProperty("domain").GetString()!;
            var shortName = service.GetProperty("name").GetString()!.Split('.').Last();
            var accessor = char.ToUpperInvariant(domain[0]) + domain[1..];
            var descriptor = SdkAssembly.GetType($"Tokuly.Sdk.ServiceDescriptors+{accessor}_{shortName}");
            Assert.NotNull(descriptor);
            var serviceName = (string)descriptor!.GetField("ServiceFullName")!.GetValue(null)!;
            Assert.Equal(service.GetProperty("name").GetString(), serviceName);
            var methodNames = descriptor.GetNestedType("Methods")!.GetFields(BindingFlags.Public | BindingFlags.Static)
                .ToDictionary(f => f.Name, f => (string)f.GetValue(null)!);
            foreach (var method in service.GetProperty("methods").EnumerateArray())
            {
                total++;
                var name = method.GetProperty("name").GetString()!;
                Assert.True(methodNames.TryGetValue(name, out var value) && value == name);
            }
        }

        Assert.Equal(1154, total);
    }
}
