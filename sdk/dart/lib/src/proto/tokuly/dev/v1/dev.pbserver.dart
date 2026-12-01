// This is a generated file - do not edit.
//
// Generated from tokuly/dev/v1/dev.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'dev.pb.dart' as $2;
import 'dev.pbjson.dart';

export 'dev.pb.dart';

abstract class TokenServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListScopesResponse> listScopes(
      $pb.ServerContext ctx, $2.ListScopesRequest request);
  $async.Future<$2.CreateTokenResponse> createToken(
      $pb.ServerContext ctx, $2.CreateTokenRequest request);
  $async.Future<$2.ListTokensResponse> listTokens(
      $pb.ServerContext ctx, $2.ListTokensRequest request);
  $async.Future<$2.RevokeTokenResponse> revokeToken(
      $pb.ServerContext ctx, $2.RevokeTokenRequest request);
  $async.Future<$2.GetCurrentTokenResponse> getCurrentToken(
      $pb.ServerContext ctx, $2.GetCurrentTokenRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListScopes':
        return $2.ListScopesRequest();
      case 'CreateToken':
        return $2.CreateTokenRequest();
      case 'ListTokens':
        return $2.ListTokensRequest();
      case 'RevokeToken':
        return $2.RevokeTokenRequest();
      case 'GetCurrentToken':
        return $2.GetCurrentTokenRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListScopes':
        return listScopes(ctx, request as $2.ListScopesRequest);
      case 'CreateToken':
        return createToken(ctx, request as $2.CreateTokenRequest);
      case 'ListTokens':
        return listTokens(ctx, request as $2.ListTokensRequest);
      case 'RevokeToken':
        return revokeToken(ctx, request as $2.RevokeTokenRequest);
      case 'GetCurrentToken':
        return getCurrentToken(ctx, request as $2.GetCurrentTokenRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => TokenServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => TokenServiceBase$messageJson;
}

abstract class AppServiceBase extends $pb.GeneratedService {
  $async.Future<$2.CreateAppResponse> createApp(
      $pb.ServerContext ctx, $2.CreateAppRequest request);
  $async.Future<$2.UpdateAppResponse> updateApp(
      $pb.ServerContext ctx, $2.UpdateAppRequest request);
  $async.Future<$2.GetAppResponse> getApp(
      $pb.ServerContext ctx, $2.GetAppRequest request);
  $async.Future<$2.ListAppsResponse> listApps(
      $pb.ServerContext ctx, $2.ListAppsRequest request);
  $async.Future<$2.DeleteAppResponse> deleteApp(
      $pb.ServerContext ctx, $2.DeleteAppRequest request);
  $async.Future<$2.RotateClientSecretResponse> rotateClientSecret(
      $pb.ServerContext ctx, $2.RotateClientSecretRequest request);
  $async.Future<$2.ListAppUsersResponse> listAppUsers(
      $pb.ServerContext ctx, $2.ListAppUsersRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateApp':
        return $2.CreateAppRequest();
      case 'UpdateApp':
        return $2.UpdateAppRequest();
      case 'GetApp':
        return $2.GetAppRequest();
      case 'ListApps':
        return $2.ListAppsRequest();
      case 'DeleteApp':
        return $2.DeleteAppRequest();
      case 'RotateClientSecret':
        return $2.RotateClientSecretRequest();
      case 'ListAppUsers':
        return $2.ListAppUsersRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateApp':
        return createApp(ctx, request as $2.CreateAppRequest);
      case 'UpdateApp':
        return updateApp(ctx, request as $2.UpdateAppRequest);
      case 'GetApp':
        return getApp(ctx, request as $2.GetAppRequest);
      case 'ListApps':
        return listApps(ctx, request as $2.ListAppsRequest);
      case 'DeleteApp':
        return deleteApp(ctx, request as $2.DeleteAppRequest);
      case 'RotateClientSecret':
        return rotateClientSecret(ctx, request as $2.RotateClientSecretRequest);
      case 'ListAppUsers':
        return listAppUsers(ctx, request as $2.ListAppUsersRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => AppServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => AppServiceBase$messageJson;
}

abstract class AuthorizationServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetPublicAppResponse> getPublicApp(
      $pb.ServerContext ctx, $2.GetPublicAppRequest request);
  $async.Future<$2.GetConsentResponse> getConsent(
      $pb.ServerContext ctx, $2.GetConsentRequest request);
  $async.Future<$2.ApproveAuthorizationResponse> approveAuthorization(
      $pb.ServerContext ctx, $2.ApproveAuthorizationRequest request);
  $async.Future<$2.DenyAuthorizationResponse> denyAuthorization(
      $pb.ServerContext ctx, $2.DenyAuthorizationRequest request);
  $async.Future<$2.GetDeviceConsentResponse> getDeviceConsent(
      $pb.ServerContext ctx, $2.GetDeviceConsentRequest request);
  $async.Future<$2.ApproveDeviceResponse> approveDevice(
      $pb.ServerContext ctx, $2.ApproveDeviceRequest request);
  $async.Future<$2.DenyDeviceResponse> denyDevice(
      $pb.ServerContext ctx, $2.DenyDeviceRequest request);
  $async.Future<$2.ListAuthorizedAppsResponse> listAuthorizedApps(
      $pb.ServerContext ctx, $2.ListAuthorizedAppsRequest request);
  $async.Future<$2.RevokeAuthorizedAppResponse> revokeAuthorizedApp(
      $pb.ServerContext ctx, $2.RevokeAuthorizedAppRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetPublicApp':
        return $2.GetPublicAppRequest();
      case 'GetConsent':
        return $2.GetConsentRequest();
      case 'ApproveAuthorization':
        return $2.ApproveAuthorizationRequest();
      case 'DenyAuthorization':
        return $2.DenyAuthorizationRequest();
      case 'GetDeviceConsent':
        return $2.GetDeviceConsentRequest();
      case 'ApproveDevice':
        return $2.ApproveDeviceRequest();
      case 'DenyDevice':
        return $2.DenyDeviceRequest();
      case 'ListAuthorizedApps':
        return $2.ListAuthorizedAppsRequest();
      case 'RevokeAuthorizedApp':
        return $2.RevokeAuthorizedAppRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetPublicApp':
        return getPublicApp(ctx, request as $2.GetPublicAppRequest);
      case 'GetConsent':
        return getConsent(ctx, request as $2.GetConsentRequest);
      case 'ApproveAuthorization':
        return approveAuthorization(
            ctx, request as $2.ApproveAuthorizationRequest);
      case 'DenyAuthorization':
        return denyAuthorization(ctx, request as $2.DenyAuthorizationRequest);
      case 'GetDeviceConsent':
        return getDeviceConsent(ctx, request as $2.GetDeviceConsentRequest);
      case 'ApproveDevice':
        return approveDevice(ctx, request as $2.ApproveDeviceRequest);
      case 'DenyDevice':
        return denyDevice(ctx, request as $2.DenyDeviceRequest);
      case 'ListAuthorizedApps':
        return listAuthorizedApps(ctx, request as $2.ListAuthorizedAppsRequest);
      case 'RevokeAuthorizedApp':
        return revokeAuthorizedApp(
            ctx, request as $2.RevokeAuthorizedAppRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      AuthorizationServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => AuthorizationServiceBase$messageJson;
}

abstract class BotServiceBase extends $pb.GeneratedService {
  $async.Future<$2.CreateBotResponse> createBot(
      $pb.ServerContext ctx, $2.CreateBotRequest request);
  $async.Future<$2.GetBotResponse> getBot(
      $pb.ServerContext ctx, $2.GetBotRequest request);
  $async.Future<$2.ListBotsResponse> listBots(
      $pb.ServerContext ctx, $2.ListBotsRequest request);
  $async.Future<$2.UpdateBotResponse> updateBot(
      $pb.ServerContext ctx, $2.UpdateBotRequest request);
  $async.Future<$2.SetBotDisabledResponse> setBotDisabled(
      $pb.ServerContext ctx, $2.SetBotDisabledRequest request);
  $async.Future<$2.DeleteBotResponse> deleteBot(
      $pb.ServerContext ctx, $2.DeleteBotRequest request);
  $async.Future<$2.CreateBotTokenResponse> createBotToken(
      $pb.ServerContext ctx, $2.CreateBotTokenRequest request);
  $async.Future<$2.ListBotTokensResponse> listBotTokens(
      $pb.ServerContext ctx, $2.ListBotTokensRequest request);
  $async.Future<$2.RevokeBotTokenResponse> revokeBotToken(
      $pb.ServerContext ctx, $2.RevokeBotTokenRequest request);
  $async.Future<$2.OfferBotTransferResponse> offerBotTransfer(
      $pb.ServerContext ctx, $2.OfferBotTransferRequest request);
  $async.Future<$2.ListBotTransfersResponse> listBotTransfers(
      $pb.ServerContext ctx, $2.ListBotTransfersRequest request);
  $async.Future<$2.AcceptBotTransferResponse> acceptBotTransfer(
      $pb.ServerContext ctx, $2.AcceptBotTransferRequest request);
  $async.Future<$2.CancelBotTransferResponse> cancelBotTransfer(
      $pb.ServerContext ctx, $2.CancelBotTransferRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'CreateBot':
        return $2.CreateBotRequest();
      case 'GetBot':
        return $2.GetBotRequest();
      case 'ListBots':
        return $2.ListBotsRequest();
      case 'UpdateBot':
        return $2.UpdateBotRequest();
      case 'SetBotDisabled':
        return $2.SetBotDisabledRequest();
      case 'DeleteBot':
        return $2.DeleteBotRequest();
      case 'CreateBotToken':
        return $2.CreateBotTokenRequest();
      case 'ListBotTokens':
        return $2.ListBotTokensRequest();
      case 'RevokeBotToken':
        return $2.RevokeBotTokenRequest();
      case 'OfferBotTransfer':
        return $2.OfferBotTransferRequest();
      case 'ListBotTransfers':
        return $2.ListBotTransfersRequest();
      case 'AcceptBotTransfer':
        return $2.AcceptBotTransferRequest();
      case 'CancelBotTransfer':
        return $2.CancelBotTransferRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'CreateBot':
        return createBot(ctx, request as $2.CreateBotRequest);
      case 'GetBot':
        return getBot(ctx, request as $2.GetBotRequest);
      case 'ListBots':
        return listBots(ctx, request as $2.ListBotsRequest);
      case 'UpdateBot':
        return updateBot(ctx, request as $2.UpdateBotRequest);
      case 'SetBotDisabled':
        return setBotDisabled(ctx, request as $2.SetBotDisabledRequest);
      case 'DeleteBot':
        return deleteBot(ctx, request as $2.DeleteBotRequest);
      case 'CreateBotToken':
        return createBotToken(ctx, request as $2.CreateBotTokenRequest);
      case 'ListBotTokens':
        return listBotTokens(ctx, request as $2.ListBotTokensRequest);
      case 'RevokeBotToken':
        return revokeBotToken(ctx, request as $2.RevokeBotTokenRequest);
      case 'OfferBotTransfer':
        return offerBotTransfer(ctx, request as $2.OfferBotTransferRequest);
      case 'ListBotTransfers':
        return listBotTransfers(ctx, request as $2.ListBotTransfersRequest);
      case 'AcceptBotTransfer':
        return acceptBotTransfer(ctx, request as $2.AcceptBotTransferRequest);
      case 'CancelBotTransfer':
        return cancelBotTransfer(ctx, request as $2.CancelBotTransferRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => BotServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => BotServiceBase$messageJson;
}

abstract class WebhookServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListEventTypesResponse> listEventTypes(
      $pb.ServerContext ctx, $2.ListEventTypesRequest request);
  $async.Future<$2.CreateWebhookResponse> createWebhook(
      $pb.ServerContext ctx, $2.CreateWebhookRequest request);
  $async.Future<$2.UpdateWebhookResponse> updateWebhook(
      $pb.ServerContext ctx, $2.UpdateWebhookRequest request);
  $async.Future<$2.GetWebhookResponse> getWebhook(
      $pb.ServerContext ctx, $2.GetWebhookRequest request);
  $async.Future<$2.ListWebhooksResponse> listWebhooks(
      $pb.ServerContext ctx, $2.ListWebhooksRequest request);
  $async.Future<$2.DeleteWebhookResponse> deleteWebhook(
      $pb.ServerContext ctx, $2.DeleteWebhookRequest request);
  $async.Future<$2.RotateWebhookSecretResponse> rotateWebhookSecret(
      $pb.ServerContext ctx, $2.RotateWebhookSecretRequest request);
  $async.Future<$2.PingWebhookResponse> pingWebhook(
      $pb.ServerContext ctx, $2.PingWebhookRequest request);
  $async.Future<$2.ListDeliveriesResponse> listDeliveries(
      $pb.ServerContext ctx, $2.ListDeliveriesRequest request);
  $async.Future<$2.GetDeliveryResponse> getDelivery(
      $pb.ServerContext ctx, $2.GetDeliveryRequest request);
  $async.Future<$2.ReplayDeliveryResponse> replayDelivery(
      $pb.ServerContext ctx, $2.ReplayDeliveryRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListEventTypes':
        return $2.ListEventTypesRequest();
      case 'CreateWebhook':
        return $2.CreateWebhookRequest();
      case 'UpdateWebhook':
        return $2.UpdateWebhookRequest();
      case 'GetWebhook':
        return $2.GetWebhookRequest();
      case 'ListWebhooks':
        return $2.ListWebhooksRequest();
      case 'DeleteWebhook':
        return $2.DeleteWebhookRequest();
      case 'RotateWebhookSecret':
        return $2.RotateWebhookSecretRequest();
      case 'PingWebhook':
        return $2.PingWebhookRequest();
      case 'ListDeliveries':
        return $2.ListDeliveriesRequest();
      case 'GetDelivery':
        return $2.GetDeliveryRequest();
      case 'ReplayDelivery':
        return $2.ReplayDeliveryRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListEventTypes':
        return listEventTypes(ctx, request as $2.ListEventTypesRequest);
      case 'CreateWebhook':
        return createWebhook(ctx, request as $2.CreateWebhookRequest);
      case 'UpdateWebhook':
        return updateWebhook(ctx, request as $2.UpdateWebhookRequest);
      case 'GetWebhook':
        return getWebhook(ctx, request as $2.GetWebhookRequest);
      case 'ListWebhooks':
        return listWebhooks(ctx, request as $2.ListWebhooksRequest);
      case 'DeleteWebhook':
        return deleteWebhook(ctx, request as $2.DeleteWebhookRequest);
      case 'RotateWebhookSecret':
        return rotateWebhookSecret(
            ctx, request as $2.RotateWebhookSecretRequest);
      case 'PingWebhook':
        return pingWebhook(ctx, request as $2.PingWebhookRequest);
      case 'ListDeliveries':
        return listDeliveries(ctx, request as $2.ListDeliveriesRequest);
      case 'GetDelivery':
        return getDelivery(ctx, request as $2.GetDeliveryRequest);
      case 'ReplayDelivery':
        return replayDelivery(ctx, request as $2.ReplayDeliveryRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => WebhookServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => WebhookServiceBase$messageJson;
}

abstract class ReferenceServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListServicesResponse> listServices(
      $pb.ServerContext ctx, $2.ListServicesRequest request);
  $async.Future<$2.GetMethodResponse> getMethod(
      $pb.ServerContext ctx, $2.GetMethodRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListServices':
        return $2.ListServicesRequest();
      case 'GetMethod':
        return $2.GetMethodRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListServices':
        return listServices(ctx, request as $2.ListServicesRequest);
      case 'GetMethod':
        return getMethod(ctx, request as $2.GetMethodRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => ReferenceServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => ReferenceServiceBase$messageJson;
}

abstract class UsageServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetUsageResponse> getUsage(
      $pb.ServerContext ctx, $2.GetUsageRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetUsage':
        return $2.GetUsageRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetUsage':
        return getUsage(ctx, request as $2.GetUsageRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => UsageServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => UsageServiceBase$messageJson;
}

abstract class MiniAppServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListMiniAppScopesResponse> listMiniAppScopes(
      $pb.ServerContext ctx, $2.ListMiniAppScopesRequest request);
  $async.Future<$2.GetMiniAppReviewResponse> getMiniAppReview(
      $pb.ServerContext ctx, $2.GetMiniAppReviewRequest request);
  $async.Future<$2.SetMiniAppManifestResponse> setMiniAppManifest(
      $pb.ServerContext ctx, $2.SetMiniAppManifestRequest request);
  $async.Future<$2.SubmitMiniAppResponse> submitMiniApp(
      $pb.ServerContext ctx, $2.SubmitMiniAppRequest request);
  $async.Future<$2.DeleteMiniAppResponse> deleteMiniApp(
      $pb.ServerContext ctx, $2.DeleteMiniAppRequest request);
  $async.Future<$2.GetMiniAppResponse> getMiniApp(
      $pb.ServerContext ctx, $2.GetMiniAppRequest request);
  $async.Future<$2.ListMiniAppsResponse> listMiniApps(
      $pb.ServerContext ctx, $2.ListMiniAppsRequest request);
  $async.Future<$2.GrantMiniAppResponse> grantMiniApp(
      $pb.ServerContext ctx, $2.GrantMiniAppRequest request);
  $async.Future<$2.RevokeMiniAppGrantResponse> revokeMiniAppGrant(
      $pb.ServerContext ctx, $2.RevokeMiniAppGrantRequest request);
  $async.Future<$2.GetMiniAppPeopleResponse> getMiniAppPeople(
      $pb.ServerContext ctx, $2.GetMiniAppPeopleRequest request);
  $async.Future<$2.CheckMiniAppFriendsResponse> checkMiniAppFriends(
      $pb.ServerContext ctx, $2.CheckMiniAppFriendsRequest request);
  $async.Future<$2.StartMiniAppSignInResponse> startMiniAppSignIn(
      $pb.ServerContext ctx, $2.StartMiniAppSignInRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListMiniAppScopes':
        return $2.ListMiniAppScopesRequest();
      case 'GetMiniAppReview':
        return $2.GetMiniAppReviewRequest();
      case 'SetMiniAppManifest':
        return $2.SetMiniAppManifestRequest();
      case 'SubmitMiniApp':
        return $2.SubmitMiniAppRequest();
      case 'DeleteMiniApp':
        return $2.DeleteMiniAppRequest();
      case 'GetMiniApp':
        return $2.GetMiniAppRequest();
      case 'ListMiniApps':
        return $2.ListMiniAppsRequest();
      case 'GrantMiniApp':
        return $2.GrantMiniAppRequest();
      case 'RevokeMiniAppGrant':
        return $2.RevokeMiniAppGrantRequest();
      case 'GetMiniAppPeople':
        return $2.GetMiniAppPeopleRequest();
      case 'CheckMiniAppFriends':
        return $2.CheckMiniAppFriendsRequest();
      case 'StartMiniAppSignIn':
        return $2.StartMiniAppSignInRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListMiniAppScopes':
        return listMiniAppScopes(ctx, request as $2.ListMiniAppScopesRequest);
      case 'GetMiniAppReview':
        return getMiniAppReview(ctx, request as $2.GetMiniAppReviewRequest);
      case 'SetMiniAppManifest':
        return setMiniAppManifest(ctx, request as $2.SetMiniAppManifestRequest);
      case 'SubmitMiniApp':
        return submitMiniApp(ctx, request as $2.SubmitMiniAppRequest);
      case 'DeleteMiniApp':
        return deleteMiniApp(ctx, request as $2.DeleteMiniAppRequest);
      case 'GetMiniApp':
        return getMiniApp(ctx, request as $2.GetMiniAppRequest);
      case 'ListMiniApps':
        return listMiniApps(ctx, request as $2.ListMiniAppsRequest);
      case 'GrantMiniApp':
        return grantMiniApp(ctx, request as $2.GrantMiniAppRequest);
      case 'RevokeMiniAppGrant':
        return revokeMiniAppGrant(ctx, request as $2.RevokeMiniAppGrantRequest);
      case 'GetMiniAppPeople':
        return getMiniAppPeople(ctx, request as $2.GetMiniAppPeopleRequest);
      case 'CheckMiniAppFriends':
        return checkMiniAppFriends(
            ctx, request as $2.CheckMiniAppFriendsRequest);
      case 'StartMiniAppSignIn':
        return startMiniAppSignIn(ctx, request as $2.StartMiniAppSignInRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => MiniAppServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => MiniAppServiceBase$messageJson;
}

abstract class MiniAppReviewServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListMiniAppReviewsResponse> listMiniAppReviews(
      $pb.ServerContext ctx, $2.ListMiniAppReviewsRequest request);
  $async.Future<$2.ReviewMiniAppResponse> reviewMiniApp(
      $pb.ServerContext ctx, $2.ReviewMiniAppRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListMiniAppReviews':
        return $2.ListMiniAppReviewsRequest();
      case 'ReviewMiniApp':
        return $2.ReviewMiniAppRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListMiniAppReviews':
        return listMiniAppReviews(ctx, request as $2.ListMiniAppReviewsRequest);
      case 'ReviewMiniApp':
        return reviewMiniApp(ctx, request as $2.ReviewMiniAppRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      MiniAppReviewServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => MiniAppReviewServiceBase$messageJson;
}
