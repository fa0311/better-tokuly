// This is a generated file - do not edit.
//
// Generated from tokuly/dev/v1/dev.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

/// How long a token lives.
class TokenExpiry extends $pb.ProtobufEnum {
  /// Treated as 30 days.
  static const TokenExpiry TOKEN_EXPIRY_UNSPECIFIED =
      TokenExpiry._(0, _omitEnumNames ? '' : 'TOKEN_EXPIRY_UNSPECIFIED');
  static const TokenExpiry TOKEN_EXPIRY_7_DAYS =
      TokenExpiry._(1, _omitEnumNames ? '' : 'TOKEN_EXPIRY_7_DAYS');
  static const TokenExpiry TOKEN_EXPIRY_30_DAYS =
      TokenExpiry._(2, _omitEnumNames ? '' : 'TOKEN_EXPIRY_30_DAYS');
  static const TokenExpiry TOKEN_EXPIRY_90_DAYS =
      TokenExpiry._(3, _omitEnumNames ? '' : 'TOKEN_EXPIRY_90_DAYS');
  static const TokenExpiry TOKEN_EXPIRY_1_YEAR =
      TokenExpiry._(4, _omitEnumNames ? '' : 'TOKEN_EXPIRY_1_YEAR');

  /// Valid until revoked.
  static const TokenExpiry TOKEN_EXPIRY_NEVER =
      TokenExpiry._(5, _omitEnumNames ? '' : 'TOKEN_EXPIRY_NEVER');

  static const $core.List<TokenExpiry> values = <TokenExpiry>[
    TOKEN_EXPIRY_UNSPECIFIED,
    TOKEN_EXPIRY_7_DAYS,
    TOKEN_EXPIRY_30_DAYS,
    TOKEN_EXPIRY_90_DAYS,
    TOKEN_EXPIRY_1_YEAR,
    TOKEN_EXPIRY_NEVER,
  ];

  static final $core.List<TokenExpiry?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 5);
  static TokenExpiry? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const TokenExpiry._(super.value, super.name);
}

/// What kind of credential made a request.
class CredentialKind extends $pb.ProtobufEnum {
  static const CredentialKind CREDENTIAL_KIND_UNSPECIFIED =
      CredentialKind._(0, _omitEnumNames ? '' : 'CREDENTIAL_KIND_UNSPECIFIED');

  /// A signed-in session: no scopes, may do everything its user may.
  static const CredentialKind CREDENTIAL_KIND_SESSION =
      CredentialKind._(1, _omitEnumNames ? '' : 'CREDENTIAL_KIND_SESSION');
  static const CredentialKind CREDENTIAL_KIND_PERSONAL_TOKEN = CredentialKind._(
      2, _omitEnumNames ? '' : 'CREDENTIAL_KIND_PERSONAL_TOKEN');

  /// An OAuth access token of an application.
  static const CredentialKind CREDENTIAL_KIND_APP =
      CredentialKind._(3, _omitEnumNames ? '' : 'CREDENTIAL_KIND_APP');
  static const CredentialKind CREDENTIAL_KIND_BOT =
      CredentialKind._(4, _omitEnumNames ? '' : 'CREDENTIAL_KIND_BOT');

  static const $core.List<CredentialKind> values = <CredentialKind>[
    CREDENTIAL_KIND_UNSPECIFIED,
    CREDENTIAL_KIND_SESSION,
    CREDENTIAL_KIND_PERSONAL_TOKEN,
    CREDENTIAL_KIND_APP,
    CREDENTIAL_KIND_BOT,
  ];

  static final $core.List<CredentialKind?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static CredentialKind? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const CredentialKind._(super.value, super.name);
}

class AppClientType extends $pb.ProtobufEnum {
  static const AppClientType APP_CLIENT_TYPE_UNSPECIFIED =
      AppClientType._(0, _omitEnumNames ? '' : 'APP_CLIENT_TYPE_UNSPECIFIED');

  /// Runs on a server and can keep a client secret.
  static const AppClientType APP_CLIENT_TYPE_CONFIDENTIAL =
      AppClientType._(1, _omitEnumNames ? '' : 'APP_CLIENT_TYPE_CONFIDENTIAL');

  /// Runs on the user's device (native app, single-page app, CLI): no
  /// secret, PKCE only.
  static const AppClientType APP_CLIENT_TYPE_PUBLIC =
      AppClientType._(2, _omitEnumNames ? '' : 'APP_CLIENT_TYPE_PUBLIC');

  static const $core.List<AppClientType> values = <AppClientType>[
    APP_CLIENT_TYPE_UNSPECIFIED,
    APP_CLIENT_TYPE_CONFIDENTIAL,
    APP_CLIENT_TYPE_PUBLIC,
  ];

  static final $core.List<AppClientType?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static AppClientType? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AppClientType._(super.value, super.name);
}

class AppStatus extends $pb.ProtobufEnum {
  static const AppStatus APP_STATUS_UNSPECIFIED =
      AppStatus._(0, _omitEnumNames ? '' : 'APP_STATUS_UNSPECIFIED');
  static const AppStatus APP_STATUS_ACTIVE =
      AppStatus._(1, _omitEnumNames ? '' : 'APP_STATUS_ACTIVE');

  /// Taken down by moderation: nothing of it works until it is restored.
  static const AppStatus APP_STATUS_DISABLED =
      AppStatus._(2, _omitEnumNames ? '' : 'APP_STATUS_DISABLED');

  static const $core.List<AppStatus> values = <AppStatus>[
    APP_STATUS_UNSPECIFIED,
    APP_STATUS_ACTIVE,
    APP_STATUS_DISABLED,
  ];

  static final $core.List<AppStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 2);
  static AppStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const AppStatus._(super.value, super.name);
}

class WebhookStatus extends $pb.ProtobufEnum {
  static const WebhookStatus WEBHOOK_STATUS_UNSPECIFIED =
      WebhookStatus._(0, _omitEnumNames ? '' : 'WEBHOOK_STATUS_UNSPECIFIED');
  static const WebhookStatus WEBHOOK_STATUS_ACTIVE =
      WebhookStatus._(1, _omitEnumNames ? '' : 'WEBHOOK_STATUS_ACTIVE');

  /// Switched off by its owner.
  static const WebhookStatus WEBHOOK_STATUS_PAUSED =
      WebhookStatus._(2, _omitEnumNames ? '' : 'WEBHOOK_STATUS_PAUSED');

  /// Switched off by Tokuly because deliveries kept failing.
  static const WebhookStatus WEBHOOK_STATUS_DISABLED =
      WebhookStatus._(3, _omitEnumNames ? '' : 'WEBHOOK_STATUS_DISABLED');

  static const $core.List<WebhookStatus> values = <WebhookStatus>[
    WEBHOOK_STATUS_UNSPECIFIED,
    WEBHOOK_STATUS_ACTIVE,
    WEBHOOK_STATUS_PAUSED,
    WEBHOOK_STATUS_DISABLED,
  ];

  static final $core.List<WebhookStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static WebhookStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const WebhookStatus._(super.value, super.name);
}

class DeliveryStatus extends $pb.ProtobufEnum {
  static const DeliveryStatus DELIVERY_STATUS_UNSPECIFIED =
      DeliveryStatus._(0, _omitEnumNames ? '' : 'DELIVERY_STATUS_UNSPECIFIED');

  /// Waiting for its first attempt.
  static const DeliveryStatus DELIVERY_STATUS_PENDING =
      DeliveryStatus._(1, _omitEnumNames ? '' : 'DELIVERY_STATUS_PENDING');
  static const DeliveryStatus DELIVERY_STATUS_SUCCEEDED =
      DeliveryStatus._(2, _omitEnumNames ? '' : 'DELIVERY_STATUS_SUCCEEDED');

  /// The last attempt failed; another is scheduled (`next_attempt_at`).
  static const DeliveryStatus DELIVERY_STATUS_RETRYING =
      DeliveryStatus._(3, _omitEnumNames ? '' : 'DELIVERY_STATUS_RETRYING');

  /// Given up.
  static const DeliveryStatus DELIVERY_STATUS_FAILED =
      DeliveryStatus._(4, _omitEnumNames ? '' : 'DELIVERY_STATUS_FAILED');

  static const $core.List<DeliveryStatus> values = <DeliveryStatus>[
    DELIVERY_STATUS_UNSPECIFIED,
    DELIVERY_STATUS_PENDING,
    DELIVERY_STATUS_SUCCEEDED,
    DELIVERY_STATUS_RETRYING,
    DELIVERY_STATUS_FAILED,
  ];

  static final $core.List<DeliveryStatus?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static DeliveryStatus? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const DeliveryStatus._(super.value, super.name);
}

/// How an RPC can be called with a token.
class ApiAccess extends $pb.ProtobufEnum {
  static const ApiAccess API_ACCESS_UNSPECIFIED =
      ApiAccess._(0, _omitEnumNames ? '' : 'API_ACCESS_UNSPECIFIED');

  /// Needs the scope in `ApiMethod.scope`.
  static const ApiAccess API_ACCESS_SCOPE =
      ApiAccess._(1, _omitEnumNames ? '' : 'API_ACCESS_SCOPE');

  /// Any valid token, whatever its scopes.
  static const ApiAccess API_ACCESS_ANY_TOKEN =
      ApiAccess._(2, _omitEnumNames ? '' : 'API_ACCESS_ANY_TOKEN');

  /// Tokens cannot call it: it takes a signed-in session.
  static const ApiAccess API_ACCESS_SESSION_ONLY =
      ApiAccess._(3, _omitEnumNames ? '' : 'API_ACCESS_SESSION_ONLY');

  static const $core.List<ApiAccess> values = <ApiAccess>[
    API_ACCESS_UNSPECIFIED,
    API_ACCESS_SCOPE,
    API_ACCESS_ANY_TOKEN,
    API_ACCESS_SESSION_ONLY,
  ];

  static final $core.List<ApiAccess?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 3);
  static ApiAccess? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const ApiAccess._(super.value, super.name);
}

class MiniAppReviewState extends $pb.ProtobufEnum {
  static const MiniAppReviewState MINI_APP_REVIEW_STATE_UNSPECIFIED =
      MiniAppReviewState._(
          0, _omitEnumNames ? '' : 'MINI_APP_REVIEW_STATE_UNSPECIFIED');

  /// Being edited; not submitted.
  static const MiniAppReviewState MINI_APP_REVIEW_STATE_DRAFT =
      MiniAppReviewState._(
          1, _omitEnumNames ? '' : 'MINI_APP_REVIEW_STATE_DRAFT');
  static const MiniAppReviewState MINI_APP_REVIEW_STATE_IN_REVIEW =
      MiniAppReviewState._(
          2, _omitEnumNames ? '' : 'MINI_APP_REVIEW_STATE_IN_REVIEW');

  /// The draft is the approved copy.
  static const MiniAppReviewState MINI_APP_REVIEW_STATE_APPROVED =
      MiniAppReviewState._(
          3, _omitEnumNames ? '' : 'MINI_APP_REVIEW_STATE_APPROVED');

  /// `review_note` says why.
  static const MiniAppReviewState MINI_APP_REVIEW_STATE_REJECTED =
      MiniAppReviewState._(
          4, _omitEnumNames ? '' : 'MINI_APP_REVIEW_STATE_REJECTED');

  static const $core.List<MiniAppReviewState> values = <MiniAppReviewState>[
    MINI_APP_REVIEW_STATE_UNSPECIFIED,
    MINI_APP_REVIEW_STATE_DRAFT,
    MINI_APP_REVIEW_STATE_IN_REVIEW,
    MINI_APP_REVIEW_STATE_APPROVED,
    MINI_APP_REVIEW_STATE_REJECTED,
  ];

  static final $core.List<MiniAppReviewState?> _byValue =
      $pb.ProtobufEnum.$_initByValueList(values, 4);
  static MiniAppReviewState? valueOf($core.int value) =>
      value < 0 || value >= _byValue.length ? null : _byValue[value];

  const MiniAppReviewState._(super.value, super.name);
}

const $core.bool _omitEnumNames =
    $core.bool.fromEnvironment('protobuf.omit_enum_names');
