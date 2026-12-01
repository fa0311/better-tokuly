// This is a generated file - do not edit.
//
// Generated from tokuly/realtime/v1/realtime.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:fixnum/fixnum.dart' as $fixnum;
import 'package:protobuf/protobuf.dart' as $pb;
import 'package:protobuf/well_known_types/google/protobuf/timestamp.pb.dart'
    as $0;

import '../../common/v1/common.pbenum.dart' as $1;

export 'package:protobuf/protobuf.dart' show GeneratedMessageGenericExtensions;

class GetEndpointsRequest extends $pb.GeneratedMessage {
  factory GetEndpointsRequest() => GetEndpointsRequest._();

  GetEndpointsRequest._();

  factory GetEndpointsRequest.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEndpointsRequest()..mergeFromBuffer(data, registry);
  factory GetEndpointsRequest.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEndpointsRequest()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetEndpointsRequest',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.realtime.v1'),
      createEmptyInstance: GetEndpointsRequest.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEndpointsRequest clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEndpointsRequest copyWith(void Function(GetEndpointsRequest) updates) =>
      super.copyWith((message) => updates(message as GetEndpointsRequest))
          as GetEndpointsRequest;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core
      .Deprecated('Use GetEndpointsRequest() / GetEndpointsRequest.new instead')
  static GetEndpointsRequest create() => GetEndpointsRequest._();
  static $pb.GeneratedMessage $_createMessage() => GetEndpointsRequest._();
  @$core.override
  GetEndpointsRequest createEmptyInstance() => GetEndpointsRequest._();
  @$core.pragma('dart2js:noInline')
  static GetEndpointsRequest getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetEndpointsRequest>(
          GetEndpointsRequest.$_createMessage);
  static GetEndpointsRequest? _defaultInstance;
}

/// Where the gateway listens. Clients try WebTransport first and fall back to
/// the WebSocket.
class GetEndpointsResponse extends $pb.GeneratedMessage {
  factory GetEndpointsResponse({
    $core.String? webtransportUrl,
    $core.Iterable<$core.List<$core.int>>? webtransportCertHashes,
    $core.String? websocketUrl,
  }) {
    final result = GetEndpointsResponse._();
    if (webtransportUrl != null) result.webtransportUrl = webtransportUrl;
    if (webtransportCertHashes != null)
      result.webtransportCertHashes.addAll(webtransportCertHashes);
    if (websocketUrl != null) result.websocketUrl = websocketUrl;
    return result;
  }

  GetEndpointsResponse._();

  factory GetEndpointsResponse.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEndpointsResponse()..mergeFromBuffer(data, registry);
  factory GetEndpointsResponse.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      GetEndpointsResponse()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'GetEndpointsResponse',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.realtime.v1'),
      createEmptyInstance: GetEndpointsResponse.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'webtransportUrl')
    ..p<$core.List<$core.int>>(
        2, _omitFieldNames ? '' : 'webtransportCertHashes', $pb.PbFieldType.PY)
    ..aOS(3, _omitFieldNames ? '' : 'websocketUrl')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEndpointsResponse clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  GetEndpointsResponse copyWith(void Function(GetEndpointsResponse) updates) =>
      super.copyWith((message) => updates(message as GetEndpointsResponse))
          as GetEndpointsResponse;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use GetEndpointsResponse() / GetEndpointsResponse.new instead')
  static GetEndpointsResponse create() => GetEndpointsResponse._();
  static $pb.GeneratedMessage $_createMessage() => GetEndpointsResponse._();
  @$core.override
  GetEndpointsResponse createEmptyInstance() => GetEndpointsResponse._();
  @$core.pragma('dart2js:noInline')
  static GetEndpointsResponse getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<GetEndpointsResponse>(
          GetEndpointsResponse.$_createMessage);
  static GetEndpointsResponse? _defaultInstance;

  /// e.g. "https://rt.example.com:4433/rt". Empty when WebTransport is disabled.
  @$pb.TagNumber(1)
  $core.String get webtransportUrl => $_getSZ(0);
  @$pb.TagNumber(1)
  set webtransportUrl($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasWebtransportUrl() => $_has(0);
  @$pb.TagNumber(1)
  void clearWebtransportUrl() => $_clearField(1);

  /// SHA-256 hashes of the gateway's certificate, for
  /// `serverCertificateHashes` when it is self-signed (development,
  /// self-hosting without a public CA). Empty when the certificate is
  /// publicly trusted.
  @$pb.TagNumber(2)
  $pb.PbList<$core.List<$core.int>> get webtransportCertHashes => $_getList(1);

  /// e.g. "wss://example.com/rt/ws".
  @$pb.TagNumber(3)
  $core.String get websocketUrl => $_getSZ(2);
  @$pb.TagNumber(3)
  set websocketUrl($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasWebsocketUrl() => $_has(2);
  @$pb.TagNumber(3)
  void clearWebsocketUrl() => $_clearField(3);
}

enum ClientFrame_Body {
  hello,
  ping,
  location,
  subscribe,
  unsubscribe,
  appState,
  typing,
  conversationPresence,
  notSet
}

/// One message of the client to the gateway.
class ClientFrame extends $pb.GeneratedMessage {
  factory ClientFrame({
    $fixnum.Int64? id,
    Hello? hello,
    Ping? ping,
    $core.List<$core.int>? location,
    Subscribe? subscribe,
    Unsubscribe? unsubscribe,
    AppState? appState,
    Typing? typing,
    ConversationPresence? conversationPresence,
  }) {
    final result = ClientFrame._();
    if (id != null) result.id = id;
    if (hello != null) result.hello = hello;
    if (ping != null) result.ping = ping;
    if (location != null) result.location = location;
    if (subscribe != null) result.subscribe = subscribe;
    if (unsubscribe != null) result.unsubscribe = unsubscribe;
    if (appState != null) result.appState = appState;
    if (typing != null) result.typing = typing;
    if (conversationPresence != null)
      result.conversationPresence = conversationPresence;
    return result;
  }

  ClientFrame._();

  factory ClientFrame.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClientFrame()..mergeFromBuffer(data, registry);
  factory ClientFrame.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ClientFrame()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, ClientFrame_Body> _ClientFrame_BodyByTag = {
    2: ClientFrame_Body.hello,
    3: ClientFrame_Body.ping,
    4: ClientFrame_Body.location,
    5: ClientFrame_Body.subscribe,
    6: ClientFrame_Body.unsubscribe,
    7: ClientFrame_Body.appState,
    8: ClientFrame_Body.typing,
    9: ClientFrame_Body.conversationPresence,
    0: ClientFrame_Body.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ClientFrame',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.realtime.v1'),
      createEmptyInstance: ClientFrame.$_createMessage)
    ..oo(0, [2, 3, 4, 5, 6, 7, 8, 9])
    ..a<$fixnum.Int64>(1, _omitFieldNames ? '' : 'id', $pb.PbFieldType.OU6,
        defaultOrMaker: $fixnum.Int64.ZERO)
    ..aOM<Hello>(2, _omitFieldNames ? '' : 'hello',
        subBuilder: Hello.$_createMessage)
    ..aOM<Ping>(3, _omitFieldNames ? '' : 'ping',
        subBuilder: Ping.$_createMessage)
    ..a<$core.List<$core.int>>(
        4, _omitFieldNames ? '' : 'location', $pb.PbFieldType.OY)
    ..aOM<Subscribe>(5, _omitFieldNames ? '' : 'subscribe',
        subBuilder: Subscribe.$_createMessage)
    ..aOM<Unsubscribe>(6, _omitFieldNames ? '' : 'unsubscribe',
        subBuilder: Unsubscribe.$_createMessage)
    ..aOM<AppState>(7, _omitFieldNames ? '' : 'appState',
        subBuilder: AppState.$_createMessage)
    ..aOM<Typing>(8, _omitFieldNames ? '' : 'typing',
        subBuilder: Typing.$_createMessage)
    ..aOM<ConversationPresence>(
        9, _omitFieldNames ? '' : 'conversationPresence',
        subBuilder: ConversationPresence.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClientFrame clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ClientFrame copyWith(void Function(ClientFrame) updates) =>
      super.copyWith((message) => updates(message as ClientFrame))
          as ClientFrame;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ClientFrame() / ClientFrame.new instead')
  static ClientFrame create() => ClientFrame._();
  static $pb.GeneratedMessage $_createMessage() => ClientFrame._();
  @$core.override
  ClientFrame createEmptyInstance() => ClientFrame._();
  @$core.pragma('dart2js:noInline')
  static ClientFrame getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ClientFrame>(
          ClientFrame.$_createMessage);
  static ClientFrame? _defaultInstance;

  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  @$pb.TagNumber(9)
  ClientFrame_Body whichBody() => _ClientFrame_BodyByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(2)
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  @$pb.TagNumber(9)
  void clearBody() => $_clearField($_whichOneof(0));

  /// Client-chosen non-zero ID; echoed as `reply_to` in the Ack/Error answer.
  /// 0 for frames that need no answer (location samples, pings).
  @$pb.TagNumber(1)
  $fixnum.Int64 get id => $_getI64(0);
  @$pb.TagNumber(1)
  set id($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasId() => $_has(0);
  @$pb.TagNumber(1)
  void clearId() => $_clearField(1);

  @$pb.TagNumber(2)
  Hello get hello => $_getN(1);
  @$pb.TagNumber(2)
  set hello(Hello value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasHello() => $_has(1);
  @$pb.TagNumber(2)
  void clearHello() => $_clearField(2);
  @$pb.TagNumber(2)
  Hello ensureHello() => $_ensure(1);

  @$pb.TagNumber(3)
  Ping get ping => $_getN(2);
  @$pb.TagNumber(3)
  set ping(Ping value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasPing() => $_has(2);
  @$pb.TagNumber(3)
  void clearPing() => $_clearField(3);
  @$pb.TagNumber(3)
  Ping ensurePing() => $_ensure(2);

  /// A location sample: an encoded `tokuly.geo.v1.LocationSample`;
  /// equivalent to LocationService.ReportLocations. On the wire this is the
  /// same as a field of that message type.
  @$pb.TagNumber(4)
  $core.List<$core.int> get location => $_getN(3);
  @$pb.TagNumber(4)
  set location($core.List<$core.int> value) => $_setBytes(3, value);
  @$pb.TagNumber(4)
  $core.bool hasLocation() => $_has(3);
  @$pb.TagNumber(4)
  void clearLocation() => $_clearField(4);

  @$pb.TagNumber(5)
  Subscribe get subscribe => $_getN(4);
  @$pb.TagNumber(5)
  set subscribe(Subscribe value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasSubscribe() => $_has(4);
  @$pb.TagNumber(5)
  void clearSubscribe() => $_clearField(5);
  @$pb.TagNumber(5)
  Subscribe ensureSubscribe() => $_ensure(4);

  @$pb.TagNumber(6)
  Unsubscribe get unsubscribe => $_getN(5);
  @$pb.TagNumber(6)
  set unsubscribe(Unsubscribe value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasUnsubscribe() => $_has(5);
  @$pb.TagNumber(6)
  void clearUnsubscribe() => $_clearField(6);
  @$pb.TagNumber(6)
  Unsubscribe ensureUnsubscribe() => $_ensure(5);

  @$pb.TagNumber(7)
  AppState get appState => $_getN(6);
  @$pb.TagNumber(7)
  set appState(AppState value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasAppState() => $_has(6);
  @$pb.TagNumber(7)
  void clearAppState() => $_clearField(7);
  @$pb.TagNumber(7)
  AppState ensureAppState() => $_ensure(6);

  @$pb.TagNumber(8)
  Typing get typing => $_getN(7);
  @$pb.TagNumber(8)
  set typing(Typing value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasTyping() => $_has(7);
  @$pb.TagNumber(8)
  void clearTyping() => $_clearField(8);
  @$pb.TagNumber(8)
  Typing ensureTyping() => $_ensure(7);

  @$pb.TagNumber(9)
  ConversationPresence get conversationPresence => $_getN(8);
  @$pb.TagNumber(9)
  set conversationPresence(ConversationPresence value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasConversationPresence() => $_has(8);
  @$pb.TagNumber(9)
  void clearConversationPresence() => $_clearField(9);
  @$pb.TagNumber(9)
  ConversationPresence ensureConversationPresence() => $_ensure(8);
}

/// The first frame of every connection, answered with `Welcome`.
class Hello extends $pb.GeneratedMessage {
  factory Hello({
    $core.String? accessToken,
    $1.Platform? platform,
    $core.String? appVersion,
    $core.String? deviceId,
    $core.bool? foreground,
    $core.Iterable<$core.String>? topics,
  }) {
    final result = Hello._();
    if (accessToken != null) result.accessToken = accessToken;
    if (platform != null) result.platform = platform;
    if (appVersion != null) result.appVersion = appVersion;
    if (deviceId != null) result.deviceId = deviceId;
    if (foreground != null) result.foreground = foreground;
    if (topics != null) result.topics.addAll(topics);
    return result;
  }

  Hello._();

  factory Hello.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Hello()..mergeFromBuffer(data, registry);
  factory Hello.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Hello()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Hello',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.realtime.v1'),
      createEmptyInstance: Hello.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'accessToken')
    ..aE<$1.Platform>(2, _omitFieldNames ? '' : 'platform',
        enumValues: $1.Platform.values)
    ..aOS(3, _omitFieldNames ? '' : 'appVersion')
    ..aOS(4, _omitFieldNames ? '' : 'deviceId')
    ..aOB(5, _omitFieldNames ? '' : 'foreground')
    ..pPS(6, _omitFieldNames ? '' : 'topics')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Hello clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Hello copyWith(void Function(Hello) updates) =>
      super.copyWith((message) => updates(message as Hello)) as Hello;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Hello() / Hello.new instead')
  static Hello create() => Hello._();
  static $pb.GeneratedMessage $_createMessage() => Hello._();
  @$core.override
  Hello createEmptyInstance() => Hello._();
  @$core.pragma('dart2js:noInline')
  static Hello getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Hello>(Hello.$_createMessage);
  static Hello? _defaultInstance;

  /// Access token. Empty for an anonymous connection.
  @$pb.TagNumber(1)
  $core.String get accessToken => $_getSZ(0);
  @$pb.TagNumber(1)
  set accessToken($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasAccessToken() => $_has(0);
  @$pb.TagNumber(1)
  void clearAccessToken() => $_clearField(1);

  @$pb.TagNumber(2)
  $1.Platform get platform => $_getN(1);
  @$pb.TagNumber(2)
  set platform($1.Platform value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasPlatform() => $_has(1);
  @$pb.TagNumber(2)
  void clearPlatform() => $_clearField(2);

  @$pb.TagNumber(3)
  $core.String get appVersion => $_getSZ(2);
  @$pb.TagNumber(3)
  set appVersion($core.String value) => $_setString(2, value);
  @$pb.TagNumber(3)
  $core.bool hasAppVersion() => $_has(2);
  @$pb.TagNumber(3)
  void clearAppVersion() => $_clearField(3);

  @$pb.TagNumber(4)
  $core.String get deviceId => $_getSZ(3);
  @$pb.TagNumber(4)
  set deviceId($core.String value) => $_setString(3, value);
  @$pb.TagNumber(4)
  $core.bool hasDeviceId() => $_has(3);
  @$pb.TagNumber(4)
  void clearDeviceId() => $_clearField(4);

  /// App is visible to the user right now.
  @$pb.TagNumber(5)
  $core.bool get foreground => $_getBF(4);
  @$pb.TagNumber(5)
  set foreground($core.bool value) => $_setBool(4, value);
  @$pb.TagNumber(5)
  $core.bool hasForeground() => $_has(4);
  @$pb.TagNumber(5)
  void clearForeground() => $_clearField(5);

  /// Topics to subscribe to right away. A topic the guard refuses does not
  /// refuse the Hello: it is announced with `Unsubscribed` before `Welcome`,
  /// so every topic not announced that way is subscribed once `Welcome`
  /// arrives (a snapshot read after it misses no frame of those topics).
  @$pb.TagNumber(6)
  $pb.PbList<$core.String> get topics => $_getList(5);
}

/// Keeps the connection alive; answered with `Pong`.
class Ping extends $pb.GeneratedMessage {
  factory Ping({
    $fixnum.Int64? nonce,
  }) {
    final result = Ping._();
    if (nonce != null) result.nonce = nonce;
    return result;
  }

  Ping._();

  factory Ping.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Ping()..mergeFromBuffer(data, registry);
  factory Ping.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Ping()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Ping',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.realtime.v1'),
      createEmptyInstance: Ping.$_createMessage)
    ..a<$fixnum.Int64>(1, _omitFieldNames ? '' : 'nonce', $pb.PbFieldType.OU6,
        defaultOrMaker: $fixnum.Int64.ZERO)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Ping clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Ping copyWith(void Function(Ping) updates) =>
      super.copyWith((message) => updates(message as Ping)) as Ping;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Ping() / Ping.new instead')
  static Ping create() => Ping._();
  static $pb.GeneratedMessage $_createMessage() => Ping._();
  @$core.override
  Ping createEmptyInstance() => Ping._();
  @$core.pragma('dart2js:noInline')
  static Ping getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Ping>(Ping.$_createMessage);
  static Ping? _defaultInstance;

  /// Echoed back for round-trip measurement.
  @$pb.TagNumber(1)
  $fixnum.Int64 get nonce => $_getI64(0);
  @$pb.TagNumber(1)
  set nonce($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNonce() => $_has(0);
  @$pb.TagNumber(1)
  void clearNonce() => $_clearField(1);
}

/// Topic names:
///   live:{stream_id}            live chat, gifts and stream state
///   party:{party_id}            watch party playback sync and chat
///   subject:{type}:{id}         live comment / reaction counters of a subject
///   share:{token}               positions of a public live share
///   asset:{asset_id}            processing progress of an upload
///   space:{space_id}            an audio room: stage, hands, reactions
///   community:{community_id}    new threads and replies of a community
///   study:{room_id}             the shared timer and presence of a study room
///   emoji:catalog               the custom emoji catalogue changed
///
/// Sent with a non-zero `ClientFrame.id`, a Subscribe is answered once it is
/// in effect: `Ack` when every topic is subscribed (frames published from then
/// on reach the connection, so a client that reads a snapshot after the `Ack`
/// misses nothing), or `Error` when the request was refused as a whole and
/// nothing of it was subscribed. The refusal says why in `Error.message`:
/// `TOPIC_FORBIDDEN` (`permission_denied`) when a topic's guard refused,
/// the same reason `Unsubscribed` gives when access ends later;
/// `TOPIC_CHECK_FAILED` or `BUS_UNAVAILABLE` (`unavailable`) when it could
/// not be decided right now; `TOPIC_INVALID`, `TOO_MANY_TOPICS`,
/// `RATE_LIMITED` for a request that cannot be served. Subscribing to a topic
/// the connection already follows is answered with `Ack` right away.
class Subscribe extends $pb.GeneratedMessage {
  factory Subscribe({
    $core.Iterable<$core.String>? topics,
  }) {
    final result = Subscribe._();
    if (topics != null) result.topics.addAll(topics);
    return result;
  }

  Subscribe._();

  factory Subscribe.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Subscribe()..mergeFromBuffer(data, registry);
  factory Subscribe.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Subscribe()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Subscribe',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.realtime.v1'),
      createEmptyInstance: Subscribe.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'topics')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Subscribe clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Subscribe copyWith(void Function(Subscribe) updates) =>
      super.copyWith((message) => updates(message as Subscribe)) as Subscribe;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Subscribe() / Subscribe.new instead')
  static Subscribe create() => Subscribe._();
  static $pb.GeneratedMessage $_createMessage() => Subscribe._();
  @$core.override
  Subscribe createEmptyInstance() => Subscribe._();
  @$core.pragma('dart2js:noInline')
  static Subscribe getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Subscribe>(Subscribe.$_createMessage);
  static Subscribe? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get topics => $_getList(0);
}

/// Leaves topics; topics the connection does not follow are ignored.
class Unsubscribe extends $pb.GeneratedMessage {
  factory Unsubscribe({
    $core.Iterable<$core.String>? topics,
  }) {
    final result = Unsubscribe._();
    if (topics != null) result.topics.addAll(topics);
    return result;
  }

  Unsubscribe._();

  factory Unsubscribe.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Unsubscribe()..mergeFromBuffer(data, registry);
  factory Unsubscribe.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Unsubscribe()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Unsubscribe',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.realtime.v1'),
      createEmptyInstance: Unsubscribe.$_createMessage)
    ..pPS(1, _omitFieldNames ? '' : 'topics')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Unsubscribe clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Unsubscribe copyWith(void Function(Unsubscribe) updates) =>
      super.copyWith((message) => updates(message as Unsubscribe))
          as Unsubscribe;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Unsubscribe() / Unsubscribe.new instead')
  static Unsubscribe create() => Unsubscribe._();
  static $pb.GeneratedMessage $_createMessage() => Unsubscribe._();
  @$core.override
  Unsubscribe createEmptyInstance() => Unsubscribe._();
  @$core.pragma('dart2js:noInline')
  static Unsubscribe getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<Unsubscribe>(
          Unsubscribe.$_createMessage);
  static Unsubscribe? _defaultInstance;

  @$pb.TagNumber(1)
  $pb.PbList<$core.String> get topics => $_getList(0);
}

/// Foreground/background transitions drive the "in app" halo.
class AppState extends $pb.GeneratedMessage {
  factory AppState({
    $core.bool? foreground,
  }) {
    final result = AppState._();
    if (foreground != null) result.foreground = foreground;
    return result;
  }

  AppState._();

  factory AppState.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AppState()..mergeFromBuffer(data, registry);
  factory AppState.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      AppState()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'AppState',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.realtime.v1'),
      createEmptyInstance: AppState.$_createMessage)
    ..aOB(1, _omitFieldNames ? '' : 'foreground')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AppState clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  AppState copyWith(void Function(AppState) updates) =>
      super.copyWith((message) => updates(message as AppState)) as AppState;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use AppState() / AppState.new instead')
  static AppState create() => AppState._();
  static $pb.GeneratedMessage $_createMessage() => AppState._();
  @$core.override
  AppState createEmptyInstance() => AppState._();
  @$core.pragma('dart2js:noInline')
  static AppState getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<AppState>(AppState.$_createMessage);
  static AppState? _defaultInstance;

  @$pb.TagNumber(1)
  $core.bool get foreground => $_getBF(0);
  @$pb.TagNumber(1)
  set foreground($core.bool value) => $_setBool(0, value);
  @$pb.TagNumber(1)
  $core.bool hasForeground() => $_has(0);
  @$pb.TagNumber(1)
  void clearForeground() => $_clearField(1);
}

/// The user starts or stops typing in a chat conversation; the chat domain
/// forwards it to the other members.
class Typing extends $pb.GeneratedMessage {
  factory Typing({
    $core.String? conversationId,
    $core.bool? typing,
  }) {
    final result = Typing._();
    if (conversationId != null) result.conversationId = conversationId;
    if (typing != null) result.typing = typing;
    return result;
  }

  Typing._();

  factory Typing.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Typing()..mergeFromBuffer(data, registry);
  factory Typing.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Typing()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Typing',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.realtime.v1'),
      createEmptyInstance: Typing.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aOB(2, _omitFieldNames ? '' : 'typing')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Typing clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Typing copyWith(void Function(Typing) updates) =>
      super.copyWith((message) => updates(message as Typing)) as Typing;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Typing() / Typing.new instead')
  static Typing create() => Typing._();
  static $pb.GeneratedMessage $_createMessage() => Typing._();
  @$core.override
  Typing createEmptyInstance() => Typing._();
  @$core.pragma('dart2js:noInline')
  static Typing getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Typing>(Typing.$_createMessage);
  static Typing? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  /// False = stopped typing.
  @$pb.TagNumber(2)
  $core.bool get typing => $_getBF(1);
  @$pb.TagNumber(2)
  set typing($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTyping() => $_has(1);
  @$pb.TagNumber(2)
  void clearTyping() => $_clearField(2);
}

/// The user opened or left a conversation screen (live co-presence in chat).
class ConversationPresence extends $pb.GeneratedMessage {
  factory ConversationPresence({
    $core.String? conversationId,
    $core.bool? present,
  }) {
    final result = ConversationPresence._();
    if (conversationId != null) result.conversationId = conversationId;
    if (present != null) result.present = present;
    return result;
  }

  ConversationPresence._();

  factory ConversationPresence.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ConversationPresence()..mergeFromBuffer(data, registry);
  factory ConversationPresence.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ConversationPresence()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ConversationPresence',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.realtime.v1'),
      createEmptyInstance: ConversationPresence.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'conversationId')
    ..aOB(2, _omitFieldNames ? '' : 'present')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ConversationPresence clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ConversationPresence copyWith(void Function(ConversationPresence) updates) =>
      super.copyWith((message) => updates(message as ConversationPresence))
          as ConversationPresence;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated(
      'Use ConversationPresence() / ConversationPresence.new instead')
  static ConversationPresence create() => ConversationPresence._();
  static $pb.GeneratedMessage $_createMessage() => ConversationPresence._();
  @$core.override
  ConversationPresence createEmptyInstance() => ConversationPresence._();
  @$core.pragma('dart2js:noInline')
  static ConversationPresence getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<ConversationPresence>(
          ConversationPresence.$_createMessage);
  static ConversationPresence? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get conversationId => $_getSZ(0);
  @$pb.TagNumber(1)
  set conversationId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConversationId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConversationId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get present => $_getBF(1);
  @$pb.TagNumber(2)
  set present($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPresent() => $_has(1);
  @$pb.TagNumber(2)
  void clearPresent() => $_clearField(2);
}

enum ServerFrame_Body {
  welcome,
  pong,
  ack,
  error,
  presence,
  topicStats,
  event,
  unsubscribed,
  notSet
}

/// One message of the gateway to the client.
class ServerFrame extends $pb.GeneratedMessage {
  factory ServerFrame({
    $fixnum.Int64? replyTo,
    $core.String? topic,
    Welcome? welcome,
    Pong? pong,
    Ack? ack,
    Error? error,
    PresenceEvent? presence,
    TopicStats? topicStats,
    Event? event,
    Unsubscribed? unsubscribed,
  }) {
    final result = ServerFrame._();
    if (replyTo != null) result.replyTo = replyTo;
    if (topic != null) result.topic = topic;
    if (welcome != null) result.welcome = welcome;
    if (pong != null) result.pong = pong;
    if (ack != null) result.ack = ack;
    if (error != null) result.error = error;
    if (presence != null) result.presence = presence;
    if (topicStats != null) result.topicStats = topicStats;
    if (event != null) result.event = event;
    if (unsubscribed != null) result.unsubscribed = unsubscribed;
    return result;
  }

  ServerFrame._();

  factory ServerFrame.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ServerFrame()..mergeFromBuffer(data, registry);
  factory ServerFrame.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      ServerFrame()..mergeFromJson(json, registry);

  static const $core.Map<$core.int, ServerFrame_Body> _ServerFrame_BodyByTag = {
    3: ServerFrame_Body.welcome,
    4: ServerFrame_Body.pong,
    5: ServerFrame_Body.ack,
    6: ServerFrame_Body.error,
    7: ServerFrame_Body.presence,
    8: ServerFrame_Body.topicStats,
    9: ServerFrame_Body.event,
    27: ServerFrame_Body.unsubscribed,
    0: ServerFrame_Body.notSet
  };
  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'ServerFrame',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.realtime.v1'),
      createEmptyInstance: ServerFrame.$_createMessage)
    ..oo(0, [3, 4, 5, 6, 7, 8, 9, 27])
    ..a<$fixnum.Int64>(1, _omitFieldNames ? '' : 'replyTo', $pb.PbFieldType.OU6,
        defaultOrMaker: $fixnum.Int64.ZERO)
    ..aOS(2, _omitFieldNames ? '' : 'topic')
    ..aOM<Welcome>(3, _omitFieldNames ? '' : 'welcome',
        subBuilder: Welcome.$_createMessage)
    ..aOM<Pong>(4, _omitFieldNames ? '' : 'pong',
        subBuilder: Pong.$_createMessage)
    ..aOM<Ack>(5, _omitFieldNames ? '' : 'ack', subBuilder: Ack.$_createMessage)
    ..aOM<Error>(6, _omitFieldNames ? '' : 'error',
        subBuilder: Error.$_createMessage)
    ..aOM<PresenceEvent>(7, _omitFieldNames ? '' : 'presence',
        subBuilder: PresenceEvent.$_createMessage)
    ..aOM<TopicStats>(8, _omitFieldNames ? '' : 'topicStats',
        subBuilder: TopicStats.$_createMessage)
    ..aOM<Event>(9, _omitFieldNames ? '' : 'event',
        subBuilder: Event.$_createMessage)
    ..aOM<Unsubscribed>(27, _omitFieldNames ? '' : 'unsubscribed',
        subBuilder: Unsubscribed.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ServerFrame clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  ServerFrame copyWith(void Function(ServerFrame) updates) =>
      super.copyWith((message) => updates(message as ServerFrame))
          as ServerFrame;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use ServerFrame() / ServerFrame.new instead')
  static ServerFrame create() => ServerFrame._();
  static $pb.GeneratedMessage $_createMessage() => ServerFrame._();
  @$core.override
  ServerFrame createEmptyInstance() => ServerFrame._();
  @$core.pragma('dart2js:noInline')
  static ServerFrame getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<ServerFrame>(
          ServerFrame.$_createMessage);
  static ServerFrame? _defaultInstance;

  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  @$pb.TagNumber(9)
  @$pb.TagNumber(27)
  ServerFrame_Body whichBody() => _ServerFrame_BodyByTag[$_whichOneof(0)]!;
  @$pb.TagNumber(3)
  @$pb.TagNumber(4)
  @$pb.TagNumber(5)
  @$pb.TagNumber(6)
  @$pb.TagNumber(7)
  @$pb.TagNumber(8)
  @$pb.TagNumber(9)
  @$pb.TagNumber(27)
  void clearBody() => $_clearField($_whichOneof(0));

  /// The ClientFrame.id this frame answers; 0 for pushed events.
  @$pb.TagNumber(1)
  $fixnum.Int64 get replyTo => $_getI64(0);
  @$pb.TagNumber(1)
  set replyTo($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasReplyTo() => $_has(0);
  @$pb.TagNumber(1)
  void clearReplyTo() => $_clearField(1);

  /// Topic for topic-scoped events; empty for user-scoped ones.
  @$pb.TagNumber(2)
  $core.String get topic => $_getSZ(1);
  @$pb.TagNumber(2)
  set topic($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasTopic() => $_has(1);
  @$pb.TagNumber(2)
  void clearTopic() => $_clearField(2);

  @$pb.TagNumber(3)
  Welcome get welcome => $_getN(2);
  @$pb.TagNumber(3)
  set welcome(Welcome value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasWelcome() => $_has(2);
  @$pb.TagNumber(3)
  void clearWelcome() => $_clearField(3);
  @$pb.TagNumber(3)
  Welcome ensureWelcome() => $_ensure(2);

  @$pb.TagNumber(4)
  Pong get pong => $_getN(3);
  @$pb.TagNumber(4)
  set pong(Pong value) => $_setField(4, value);
  @$pb.TagNumber(4)
  $core.bool hasPong() => $_has(3);
  @$pb.TagNumber(4)
  void clearPong() => $_clearField(4);
  @$pb.TagNumber(4)
  Pong ensurePong() => $_ensure(3);

  @$pb.TagNumber(5)
  Ack get ack => $_getN(4);
  @$pb.TagNumber(5)
  set ack(Ack value) => $_setField(5, value);
  @$pb.TagNumber(5)
  $core.bool hasAck() => $_has(4);
  @$pb.TagNumber(5)
  void clearAck() => $_clearField(5);
  @$pb.TagNumber(5)
  Ack ensureAck() => $_ensure(4);

  @$pb.TagNumber(6)
  Error get error => $_getN(5);
  @$pb.TagNumber(6)
  set error(Error value) => $_setField(6, value);
  @$pb.TagNumber(6)
  $core.bool hasError() => $_has(5);
  @$pb.TagNumber(6)
  void clearError() => $_clearField(6);
  @$pb.TagNumber(6)
  Error ensureError() => $_ensure(5);

  @$pb.TagNumber(7)
  PresenceEvent get presence => $_getN(6);
  @$pb.TagNumber(7)
  set presence(PresenceEvent value) => $_setField(7, value);
  @$pb.TagNumber(7)
  $core.bool hasPresence() => $_has(6);
  @$pb.TagNumber(7)
  void clearPresence() => $_clearField(7);
  @$pb.TagNumber(7)
  PresenceEvent ensurePresence() => $_ensure(6);

  @$pb.TagNumber(8)
  TopicStats get topicStats => $_getN(7);
  @$pb.TagNumber(8)
  set topicStats(TopicStats value) => $_setField(8, value);
  @$pb.TagNumber(8)
  $core.bool hasTopicStats() => $_has(7);
  @$pb.TagNumber(8)
  void clearTopicStats() => $_clearField(8);
  @$pb.TagNumber(8)
  TopicStats ensureTopicStats() => $_ensure(7);

  /// Something a domain pushes: a chat message, a friend's position...
  @$pb.TagNumber(9)
  Event get event => $_getN(8);
  @$pb.TagNumber(9)
  set event(Event value) => $_setField(9, value);
  @$pb.TagNumber(9)
  $core.bool hasEvent() => $_has(8);
  @$pb.TagNumber(9)
  void clearEvent() => $_clearField(9);
  @$pb.TagNumber(9)
  Event ensureEvent() => $_ensure(8);

  /// The server ended one of this connection's topic subscriptions.
  @$pb.TagNumber(27)
  Unsubscribed get unsubscribed => $_getN(9);
  @$pb.TagNumber(27)
  set unsubscribed(Unsubscribed value) => $_setField(27, value);
  @$pb.TagNumber(27)
  $core.bool hasUnsubscribed() => $_has(9);
  @$pb.TagNumber(27)
  void clearUnsubscribed() => $_clearField(27);
  @$pb.TagNumber(27)
  Unsubscribed ensureUnsubscribed() => $_ensure(9);
}

/// A domain's event, carried as bytes so that the envelope does not depend on
/// the domains.
///
/// `type` is the full name of the message encoded in `payload`. Every domain
/// has one event message, whose `oneof` says what happened:
///
///   tokuly.geo.v1.GeoEvent                 friends' positions, gatherings, trips, place alerts, SOS
///   tokuly.social.v1.SocialEvent           friend requests, bumps, buzzes, map reactions
///   tokuly.chat.v1.ChatEvent               messages, reactions, read receipts, typing, calls
///   tokuly.notify.v1.NotifyEvent           the notification inbox
///   tokuly.live.v1.LiveEvent               live streams
///   tokuly.video.v1.VideoEvent             a video's processing state, watch parties
///   tokuly.notes.v1.NotesEvent             note counters, stories
///   tokuly.media.v1.MediaEvent             processing progress of an upload
///   tokuly.wallet.v1.WalletEvent           balance, purchases, payouts
///   tokuly.engagement.v1.EngagementEvent   comments and counters of a subject
///   tokuly.quest.v1.QuestEvent             XP, missions, badges
///   tokuly.plans.v1.PlansEvent             plans and free-time status
///   tokuly.school.v1.SchoolEvent           study rooms and timetables
///   tokuly.spaces.v1.SpacesEvent           audio rooms
///   tokuly.community.v1.CommunityEvent     communities
///   tokuly.ask.v1.AskEvent                 question boxes
///   tokuly.emoji.v1.EmojiEvent             custom emoji
///   tokuly.moments.v1.MomentsEvent         the daily moment
///
/// A client decodes the types it knows and ignores every other frame: the
/// server it talks to may be newer and send types that did not exist when the
/// client was built.
class Event extends $pb.GeneratedMessage {
  factory Event({
    $core.String? type,
    $core.List<$core.int>? payload,
  }) {
    final result = Event._();
    if (type != null) result.type = type;
    if (payload != null) result.payload = payload;
    return result;
  }

  Event._();

  factory Event.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Event()..mergeFromBuffer(data, registry);
  factory Event.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Event()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Event',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.realtime.v1'),
      createEmptyInstance: Event.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'type')
    ..a<$core.List<$core.int>>(
        2, _omitFieldNames ? '' : 'payload', $pb.PbFieldType.OY)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Event clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Event copyWith(void Function(Event) updates) =>
      super.copyWith((message) => updates(message as Event)) as Event;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Event() / Event.new instead')
  static Event create() => Event._();
  static $pb.GeneratedMessage $_createMessage() => Event._();
  @$core.override
  Event createEmptyInstance() => Event._();
  @$core.pragma('dart2js:noInline')
  static Event getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Event>(Event.$_createMessage);
  static Event? _defaultInstance;

  /// Full name of the message in `payload`, e.g. `tokuly.chat.v1.ChatEvent`.
  @$pb.TagNumber(1)
  $core.String get type => $_getSZ(0);
  @$pb.TagNumber(1)
  set type($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasType() => $_has(0);
  @$pb.TagNumber(1)
  void clearType() => $_clearField(1);

  /// That message, encoded.
  @$pb.TagNumber(2)
  $core.List<$core.int> get payload => $_getN(1);
  @$pb.TagNumber(2)
  set payload($core.List<$core.int> value) => $_setBytes(1, value);
  @$pb.TagNumber(2)
  $core.bool hasPayload() => $_has(1);
  @$pb.TagNumber(2)
  void clearPayload() => $_clearField(2);
}

/// Answer to `Hello`: the connection is established.
class Welcome extends $pb.GeneratedMessage {
  factory Welcome({
    $core.String? connectionId,
    $core.String? userId,
    $0.Timestamp? serverTime,
    $core.int? pingIntervalSeconds,
    $core.String? transport,
    $core.int? movingIntervalSeconds,
    $core.int? stationaryIntervalSeconds,
    $core.int? protocolVersion,
  }) {
    final result = Welcome._();
    if (connectionId != null) result.connectionId = connectionId;
    if (userId != null) result.userId = userId;
    if (serverTime != null) result.serverTime = serverTime;
    if (pingIntervalSeconds != null)
      result.pingIntervalSeconds = pingIntervalSeconds;
    if (transport != null) result.transport = transport;
    if (movingIntervalSeconds != null)
      result.movingIntervalSeconds = movingIntervalSeconds;
    if (stationaryIntervalSeconds != null)
      result.stationaryIntervalSeconds = stationaryIntervalSeconds;
    if (protocolVersion != null) result.protocolVersion = protocolVersion;
    return result;
  }

  Welcome._();

  factory Welcome.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Welcome()..mergeFromBuffer(data, registry);
  factory Welcome.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Welcome()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Welcome',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.realtime.v1'),
      createEmptyInstance: Welcome.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'connectionId')
    ..aOS(2, _omitFieldNames ? '' : 'userId')
    ..aOM<$0.Timestamp>(3, _omitFieldNames ? '' : 'serverTime',
        subBuilder: $0.Timestamp.$_createMessage)
    ..aI(4, _omitFieldNames ? '' : 'pingIntervalSeconds')
    ..aOS(5, _omitFieldNames ? '' : 'transport')
    ..aI(6, _omitFieldNames ? '' : 'movingIntervalSeconds')
    ..aI(7, _omitFieldNames ? '' : 'stationaryIntervalSeconds')
    ..aI(8, _omitFieldNames ? '' : 'protocolVersion',
        fieldType: $pb.PbFieldType.OU3)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Welcome clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Welcome copyWith(void Function(Welcome) updates) =>
      super.copyWith((message) => updates(message as Welcome)) as Welcome;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Welcome() / Welcome.new instead')
  static Welcome create() => Welcome._();
  static $pb.GeneratedMessage $_createMessage() => Welcome._();
  @$core.override
  Welcome createEmptyInstance() => Welcome._();
  @$core.pragma('dart2js:noInline')
  static Welcome getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Welcome>(Welcome.$_createMessage);
  static Welcome? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get connectionId => $_getSZ(0);
  @$pb.TagNumber(1)
  set connectionId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasConnectionId() => $_has(0);
  @$pb.TagNumber(1)
  void clearConnectionId() => $_clearField(1);

  /// Empty for anonymous connections.
  @$pb.TagNumber(2)
  $core.String get userId => $_getSZ(1);
  @$pb.TagNumber(2)
  set userId($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasUserId() => $_has(1);
  @$pb.TagNumber(2)
  void clearUserId() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.Timestamp get serverTime => $_getN(2);
  @$pb.TagNumber(3)
  set serverTime($0.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasServerTime() => $_has(2);
  @$pb.TagNumber(3)
  void clearServerTime() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.Timestamp ensureServerTime() => $_ensure(2);

  /// Send a Ping at least this often; the server drops silent connections.
  @$pb.TagNumber(4)
  $core.int get pingIntervalSeconds => $_getIZ(3);
  @$pb.TagNumber(4)
  set pingIntervalSeconds($core.int value) => $_setSignedInt32(3, value);
  @$pb.TagNumber(4)
  $core.bool hasPingIntervalSeconds() => $_has(3);
  @$pb.TagNumber(4)
  void clearPingIntervalSeconds() => $_clearField(4);

  /// "webtransport" | "websocket".
  @$pb.TagNumber(5)
  $core.String get transport => $_getSZ(4);
  @$pb.TagNumber(5)
  set transport($core.String value) => $_setString(4, value);
  @$pb.TagNumber(5)
  $core.bool hasTransport() => $_has(4);
  @$pb.TagNumber(5)
  void clearTransport() => $_clearField(5);

  /// Suggested location report cadence.
  @$pb.TagNumber(6)
  $core.int get movingIntervalSeconds => $_getIZ(5);
  @$pb.TagNumber(6)
  set movingIntervalSeconds($core.int value) => $_setSignedInt32(5, value);
  @$pb.TagNumber(6)
  $core.bool hasMovingIntervalSeconds() => $_has(5);
  @$pb.TagNumber(6)
  void clearMovingIntervalSeconds() => $_clearField(6);

  @$pb.TagNumber(7)
  $core.int get stationaryIntervalSeconds => $_getIZ(6);
  @$pb.TagNumber(7)
  set stationaryIntervalSeconds($core.int value) => $_setSignedInt32(6, value);
  @$pb.TagNumber(7)
  $core.bool hasStationaryIntervalSeconds() => $_has(6);
  @$pb.TagNumber(7)
  void clearStationaryIntervalSeconds() => $_clearField(7);

  /// Version of this protocol the gateway speaks. It goes up when a client
  /// built for the previous one would no longer understand what it is sent.
  /// A client that sees a higher number than it was built for keeps its
  /// connection and asks to be reloaded.
  @$pb.TagNumber(8)
  $core.int get protocolVersion => $_getIZ(7);
  @$pb.TagNumber(8)
  set protocolVersion($core.int value) => $_setUnsignedInt32(7, value);
  @$pb.TagNumber(8)
  $core.bool hasProtocolVersion() => $_has(7);
  @$pb.TagNumber(8)
  void clearProtocolVersion() => $_clearField(8);
}

/// Answer to `Ping`.
class Pong extends $pb.GeneratedMessage {
  factory Pong({
    $fixnum.Int64? nonce,
    $0.Timestamp? serverTime,
  }) {
    final result = Pong._();
    if (nonce != null) result.nonce = nonce;
    if (serverTime != null) result.serverTime = serverTime;
    return result;
  }

  Pong._();

  factory Pong.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Pong()..mergeFromBuffer(data, registry);
  factory Pong.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Pong()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Pong',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.realtime.v1'),
      createEmptyInstance: Pong.$_createMessage)
    ..a<$fixnum.Int64>(1, _omitFieldNames ? '' : 'nonce', $pb.PbFieldType.OU6,
        defaultOrMaker: $fixnum.Int64.ZERO)
    ..aOM<$0.Timestamp>(2, _omitFieldNames ? '' : 'serverTime',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Pong clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Pong copyWith(void Function(Pong) updates) =>
      super.copyWith((message) => updates(message as Pong)) as Pong;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Pong() / Pong.new instead')
  static Pong create() => Pong._();
  static $pb.GeneratedMessage $_createMessage() => Pong._();
  @$core.override
  Pong createEmptyInstance() => Pong._();
  @$core.pragma('dart2js:noInline')
  static Pong getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Pong>(Pong.$_createMessage);
  static Pong? _defaultInstance;

  @$pb.TagNumber(1)
  $fixnum.Int64 get nonce => $_getI64(0);
  @$pb.TagNumber(1)
  set nonce($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasNonce() => $_has(0);
  @$pb.TagNumber(1)
  void clearNonce() => $_clearField(1);

  @$pb.TagNumber(2)
  $0.Timestamp get serverTime => $_getN(1);
  @$pb.TagNumber(2)
  set serverTime($0.Timestamp value) => $_setField(2, value);
  @$pb.TagNumber(2)
  $core.bool hasServerTime() => $_has(1);
  @$pb.TagNumber(2)
  void clearServerTime() => $_clearField(2);
  @$pb.TagNumber(2)
  $0.Timestamp ensureServerTime() => $_ensure(1);
}

/// The frame named in `reply_to` was carried out (for a `Subscribe`: its
/// topics are subscribed).
class Ack extends $pb.GeneratedMessage {
  factory Ack() => Ack._();

  Ack._();

  factory Ack.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Ack()..mergeFromBuffer(data, registry);
  factory Ack.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Ack()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Ack',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.realtime.v1'),
      createEmptyInstance: Ack.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Ack clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Ack copyWith(void Function(Ack) updates) =>
      super.copyWith((message) => updates(message as Ack)) as Ack;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Ack() / Ack.new instead')
  static Ack create() => Ack._();
  static $pb.GeneratedMessage $_createMessage() => Ack._();
  @$core.override
  Ack createEmptyInstance() => Ack._();
  @$core.pragma('dart2js:noInline')
  static Ack getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Ack>(Ack.$_createMessage);
  static Ack? _defaultInstance;
}

/// A frame was refused. Fatal ones are followed by the server closing the
/// connection.
class Error extends $pb.GeneratedMessage {
  factory Error({
    $core.String? code,
    $core.String? message,
    $core.bool? fatal,
  }) {
    final result = Error._();
    if (code != null) result.code = code;
    if (message != null) result.message = message;
    if (fatal != null) result.fatal = fatal;
    return result;
  }

  Error._();

  factory Error.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Error()..mergeFromBuffer(data, registry);
  factory Error.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Error()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Error',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.realtime.v1'),
      createEmptyInstance: Error.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'code')
    ..aOS(2, _omitFieldNames ? '' : 'message')
    ..aOB(3, _omitFieldNames ? '' : 'fatal')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Error clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Error copyWith(void Function(Error) updates) =>
      super.copyWith((message) => updates(message as Error)) as Error;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Error() / Error.new instead')
  static Error create() => Error._();
  static $pb.GeneratedMessage $_createMessage() => Error._();
  @$core.override
  Error createEmptyInstance() => Error._();
  @$core.pragma('dart2js:noInline')
  static Error getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<Error>(Error.$_createMessage);
  static Error? _defaultInstance;

  /// Connect-style code name, e.g. "unauthenticated", "permission_denied".
  @$pb.TagNumber(1)
  $core.String get code => $_getSZ(0);
  @$pb.TagNumber(1)
  set code($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasCode() => $_has(0);
  @$pb.TagNumber(1)
  void clearCode() => $_clearField(1);

  /// The reason, SCREAMING_SNAKE_CASE, as in the `x-tokuly-error` header of
  /// RPCs.
  @$pb.TagNumber(2)
  $core.String get message => $_getSZ(1);
  @$pb.TagNumber(2)
  set message($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasMessage() => $_has(1);
  @$pb.TagNumber(2)
  void clearMessage() => $_clearField(2);

  /// The connection will be closed by the server after this frame.
  @$pb.TagNumber(3)
  $core.bool get fatal => $_getBF(2);
  @$pb.TagNumber(3)
  set fatal($core.bool value) => $_setBool(2, value);
  @$pb.TagNumber(3)
  $core.bool hasFatal() => $_has(2);
  @$pb.TagNumber(3)
  void clearFatal() => $_clearField(3);
}

/// A friend came online / went offline, or moved between foreground and background.
class PresenceEvent extends $pb.GeneratedMessage {
  factory PresenceEvent({
    $core.String? userId,
    $core.bool? online,
    $0.Timestamp? lastSeenAt,
  }) {
    final result = PresenceEvent._();
    if (userId != null) result.userId = userId;
    if (online != null) result.online = online;
    if (lastSeenAt != null) result.lastSeenAt = lastSeenAt;
    return result;
  }

  PresenceEvent._();

  factory PresenceEvent.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PresenceEvent()..mergeFromBuffer(data, registry);
  factory PresenceEvent.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      PresenceEvent()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'PresenceEvent',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.realtime.v1'),
      createEmptyInstance: PresenceEvent.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'userId')
    ..aOB(2, _omitFieldNames ? '' : 'online')
    ..aOM<$0.Timestamp>(3, _omitFieldNames ? '' : 'lastSeenAt',
        subBuilder: $0.Timestamp.$_createMessage)
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PresenceEvent clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  PresenceEvent copyWith(void Function(PresenceEvent) updates) =>
      super.copyWith((message) => updates(message as PresenceEvent))
          as PresenceEvent;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use PresenceEvent() / PresenceEvent.new instead')
  static PresenceEvent create() => PresenceEvent._();
  static $pb.GeneratedMessage $_createMessage() => PresenceEvent._();
  @$core.override
  PresenceEvent createEmptyInstance() => PresenceEvent._();
  @$core.pragma('dart2js:noInline')
  static PresenceEvent getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<PresenceEvent>(
          PresenceEvent.$_createMessage);
  static PresenceEvent? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get userId => $_getSZ(0);
  @$pb.TagNumber(1)
  set userId($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasUserId() => $_has(0);
  @$pb.TagNumber(1)
  void clearUserId() => $_clearField(1);

  @$pb.TagNumber(2)
  $core.bool get online => $_getBF(1);
  @$pb.TagNumber(2)
  set online($core.bool value) => $_setBool(1, value);
  @$pb.TagNumber(2)
  $core.bool hasOnline() => $_has(1);
  @$pb.TagNumber(2)
  void clearOnline() => $_clearField(2);

  @$pb.TagNumber(3)
  $0.Timestamp get lastSeenAt => $_getN(2);
  @$pb.TagNumber(3)
  set lastSeenAt($0.Timestamp value) => $_setField(3, value);
  @$pb.TagNumber(3)
  $core.bool hasLastSeenAt() => $_has(2);
  @$pb.TagNumber(3)
  void clearLastSeenAt() => $_clearField(3);
  @$pb.TagNumber(3)
  $0.Timestamp ensureLastSeenAt() => $_ensure(2);
}

/// The server dropped a subscription: the subscriber lost access to the
/// topic (banned, removed, blocked, unfriended, left, the audience was
/// narrowed) or the topic itself is gone. Nothing more of the topic arrives
/// on this connection. The client should stop treating the topic as live and
/// must not subscribe again by itself: a new `Subscribe` runs the topic's
/// guard again and is answered with `TOPIC_FORBIDDEN` while access stays
/// lost. `ServerFrame.topic` is the same topic.
class Unsubscribed extends $pb.GeneratedMessage {
  factory Unsubscribed({
    $core.String? topic,
    $core.String? reason,
  }) {
    final result = Unsubscribed._();
    if (topic != null) result.topic = topic;
    if (reason != null) result.reason = reason;
    return result;
  }

  Unsubscribed._();

  factory Unsubscribed.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Unsubscribed()..mergeFromBuffer(data, registry);
  factory Unsubscribed.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      Unsubscribed()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'Unsubscribed',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.realtime.v1'),
      createEmptyInstance: Unsubscribed.$_createMessage)
    ..aOS(1, _omitFieldNames ? '' : 'topic')
    ..aOS(2, _omitFieldNames ? '' : 'reason')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Unsubscribed clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  Unsubscribed copyWith(void Function(Unsubscribed) updates) =>
      super.copyWith((message) => updates(message as Unsubscribed))
          as Unsubscribed;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use Unsubscribed() / Unsubscribed.new instead')
  static Unsubscribed create() => Unsubscribed._();
  static $pb.GeneratedMessage $_createMessage() => Unsubscribed._();
  @$core.override
  Unsubscribed createEmptyInstance() => Unsubscribed._();
  @$core.pragma('dart2js:noInline')
  static Unsubscribed getDefault() =>
      _defaultInstance ??= $pb.GeneratedMessage.$_defaultFor<Unsubscribed>(
          Unsubscribed.$_createMessage);
  static Unsubscribed? _defaultInstance;

  @$pb.TagNumber(1)
  $core.String get topic => $_getSZ(0);
  @$pb.TagNumber(1)
  set topic($core.String value) => $_setString(0, value);
  @$pb.TagNumber(1)
  $core.bool hasTopic() => $_has(0);
  @$pb.TagNumber(1)
  void clearTopic() => $_clearField(1);

  /// `TOPIC_FORBIDDEN`: the topic's guard no longer admits the subscriber.
  /// `TOPIC_CLOSED`: the topic ended for everyone (room deleted, stream or
  /// share over).
  @$pb.TagNumber(2)
  $core.String get reason => $_getSZ(1);
  @$pb.TagNumber(2)
  set reason($core.String value) => $_setString(1, value);
  @$pb.TagNumber(2)
  $core.bool hasReason() => $_has(1);
  @$pb.TagNumber(2)
  void clearReason() => $_clearField(2);
}

/// Audience size of a subscribed topic (e.g. live viewer count).
class TopicStats extends $pb.GeneratedMessage {
  factory TopicStats({
    $fixnum.Int64? subscriberCount,
  }) {
    final result = TopicStats._();
    if (subscriberCount != null) result.subscriberCount = subscriberCount;
    return result;
  }

  TopicStats._();

  factory TopicStats.fromBuffer($core.List<$core.int> data,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TopicStats()..mergeFromBuffer(data, registry);
  factory TopicStats.fromJson($core.String json,
          [$pb.ExtensionRegistry registry = $pb.ExtensionRegistry.EMPTY]) =>
      TopicStats()..mergeFromJson(json, registry);

  static final $pb.BuilderInfo _i = $pb.BuilderInfo(
      _omitMessageNames ? '' : 'TopicStats',
      package:
          const $pb.PackageName(_omitMessageNames ? '' : 'tokuly.realtime.v1'),
      createEmptyInstance: TopicStats.$_createMessage)
    ..aInt64(1, _omitFieldNames ? '' : 'subscriberCount')
    ..hasRequiredFields = false;

  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TopicStats clone() => deepCopy();
  @$core.Deprecated('See https://github.com/google/protobuf.dart/issues/998.')
  TopicStats copyWith(void Function(TopicStats) updates) =>
      super.copyWith((message) => updates(message as TopicStats)) as TopicStats;

  @$core.override
  $pb.BuilderInfo get info_ => _i;

  @$core.pragma('dart2js:noInline')
  @$core.Deprecated('Use TopicStats() / TopicStats.new instead')
  static TopicStats create() => TopicStats._();
  static $pb.GeneratedMessage $_createMessage() => TopicStats._();
  @$core.override
  TopicStats createEmptyInstance() => TopicStats._();
  @$core.pragma('dart2js:noInline')
  static TopicStats getDefault() => _defaultInstance ??=
      $pb.GeneratedMessage.$_defaultFor<TopicStats>(TopicStats.$_createMessage);
  static TopicStats? _defaultInstance;

  @$pb.TagNumber(1)
  $fixnum.Int64 get subscriberCount => $_getI64(0);
  @$pb.TagNumber(1)
  set subscriberCount($fixnum.Int64 value) => $_setInt64(0, value);
  @$pb.TagNumber(1)
  $core.bool hasSubscriberCount() => $_has(0);
  @$pb.TagNumber(1)
  void clearSubscriberCount() => $_clearField(1);
}

/// Connection bootstrap info for clients.
class RealtimeServiceApi {
  final $pb.RpcClient _client;

  RealtimeServiceApi(this._client);

  /// Where and how to connect. Public (no sign-in); the token is sent in the
  /// Hello frame. No RPC-specific errors.
  $async.Future<GetEndpointsResponse> getEndpoints(
          $pb.ClientContext? ctx, GetEndpointsRequest request) =>
      _client.invoke<GetEndpointsResponse>(ctx, 'RealtimeService',
          'GetEndpoints', request, GetEndpointsResponse());
}

const $core.bool _omitFieldNames =
    $core.bool.fromEnvironment('protobuf.omit_field_names');
const $core.bool _omitMessageNames =
    $core.bool.fromEnvironment('protobuf.omit_message_names');
