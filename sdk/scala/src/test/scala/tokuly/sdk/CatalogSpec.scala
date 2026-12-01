package tokuly.sdk

import munit.FunSuite
import tokuly.sdk.generated.ServiceCatalog

/** Guards the generated API surface: the SDK must expose every service and
  * every RPC from the compiler-validated catalog, with descriptors that
  * resolve for all request/response types.
  *
  * If `proto/tokuly` changes, regenerate (`python3 sdk/scala/tools/generate.py`)
  * and update the pinned counts/SHA below to the generator's printed values.
  */
class CatalogSpec extends FunSuite {
  test("catalog covers the full API surface (123 services / 1156 RPCs)") {
    assertEquals(ServiceCatalog.serviceCount, 123)
    assertEquals(ServiceCatalog.methodCount, 1156)
    assertEquals(ServiceCatalog.services.size, 123)
    assertEquals(ServiceCatalog.services.values.map(_.methods.size).sum, 1156)
    assertEquals(ServiceCatalog.streamingMethods.size, 4)
  }

  test("generated catalog matches the committed descriptor revision") {
    assertEquals(
      ServiceCatalog.descriptorSha256,
      "42e2621cf38ffe1ee17df22abe130112efcfddefbd931aa94551f751dbf63f5d"
    )
    assertEquals(TokulyDescriptors.descriptorSha256, ServiceCatalog.descriptorSha256)
  }

  test("every RPC carries unary/streaming kind, path and message types") {
    ServiceCatalog.services.foreach {
      case (name, info) =>
        assertEquals(info.fullName, name)
        info.methods.foreach { m =>
          assertEquals(m.service, name)
          assertEquals(m.path, s"/$name/${m.method}")
          assert(m.requestType.nonEmpty && m.responseType.nonEmpty, m.path)
        }
    }
    val streamingPaths = ServiceCatalog.streamingMethods.map(_.path).toSet
    assertEquals(
      streamingPaths,
      Set(
        "/tokuly.geo.v1.LocationService/WatchFriendLocations",
        "/tokuly.geo.v1.LocationService/WatchLiveShare",
        "/tokuly.media.v1.MediaService/WatchAsset",
        "/tokuly.social.v1.FriendService/DiscoverNearby"
      )
    )
  }

  test("all service and message descriptors resolve from the embedded set") {
    var checked = 0
    ServiceCatalog.services.foreach {
      case (name, info) =>
        assert(TokulyDescriptors.services.contains(name), name)
        info.methods.foreach { m =>
          TokulyDescriptors.message(m.requestType)
          TokulyDescriptors.message(m.responseType)
          checked += 1
        }
    }
    assertEquals(checked, 1156)
  }

  test("every service has a generated client accessor on TokulyClient") {
    val clientMethods = classOf[TokulyClient].getMethods.toVector.filter { m =>
      m.getParameterCount == 0 &&
        m.getReturnType.getName.startsWith("tokuly.sdk.generated.") &&
        m.getReturnType.getName.endsWith("Client")
    }
    assertEquals(clientMethods.size, 123)
    val names = clientMethods.map(_.getReturnType.getSimpleName).toSet
    assert(names.contains("AuthServiceClient"), "AuthServiceClient exists")
    // The two ClipServices are disambiguated instead of colliding.
    assert(names.contains("LiveClipServiceClient"), "LiveClipServiceClient exists")
    assert(names.contains("NotesClipServiceClient"), "NotesClipServiceClient exists")
  }
}
