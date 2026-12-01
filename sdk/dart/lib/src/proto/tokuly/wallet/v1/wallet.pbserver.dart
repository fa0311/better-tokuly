// This is a generated file - do not edit.
//
// Generated from tokuly/wallet/v1/wallet.proto.

// @dart = 3.3

// ignore_for_file: annotate_overrides, camel_case_types, comment_references
// ignore_for_file: constant_identifier_names
// ignore_for_file: curly_braces_in_flow_control_structures
// ignore_for_file: deprecated_member_use_from_same_package, library_prefixes
// ignore_for_file: non_constant_identifier_names, prefer_relative_imports

import 'dart:async' as $async;
import 'dart:core' as $core;

import 'package:protobuf/protobuf.dart' as $pb;

import 'wallet.pb.dart' as $2;
import 'wallet.pbjson.dart';

export 'wallet.pb.dart';

abstract class WalletServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetBalanceResponse> getBalance(
      $pb.ServerContext ctx, $2.GetBalanceRequest request);
  $async.Future<$2.ListLedgerEntriesResponse> listLedgerEntries(
      $pb.ServerContext ctx, $2.ListLedgerEntriesRequest request);
  $async.Future<$2.ListCoinPackagesResponse> listCoinPackages(
      $pb.ServerContext ctx, $2.ListCoinPackagesRequest request);
  $async.Future<$2.StartPurchaseResponse> startPurchase(
      $pb.ServerContext ctx, $2.StartPurchaseRequest request);
  $async.Future<$2.ConfirmPurchaseResponse> confirmPurchase(
      $pb.ServerContext ctx, $2.ConfirmPurchaseRequest request);
  $async.Future<$2.CancelPurchaseResponse> cancelPurchase(
      $pb.ServerContext ctx, $2.CancelPurchaseRequest request);
  $async.Future<$2.GetPurchaseResponse> getPurchase(
      $pb.ServerContext ctx, $2.GetPurchaseRequest request);
  $async.Future<$2.ListPurchasesResponse> listPurchases(
      $pb.ServerContext ctx, $2.ListPurchasesRequest request);
  $async.Future<$2.GetDailyBonusResponse> getDailyBonus(
      $pb.ServerContext ctx, $2.GetDailyBonusRequest request);
  $async.Future<$2.ClaimDailyBonusResponse> claimDailyBonus(
      $pb.ServerContext ctx, $2.ClaimDailyBonusRequest request);
  $async.Future<$2.GetSpendingLimitResponse> getSpendingLimit(
      $pb.ServerContext ctx, $2.GetSpendingLimitRequest request);
  $async.Future<$2.SetSpendingLimitResponse> setSpendingLimit(
      $pb.ServerContext ctx, $2.SetSpendingLimitRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetBalance':
        return $2.GetBalanceRequest();
      case 'ListLedgerEntries':
        return $2.ListLedgerEntriesRequest();
      case 'ListCoinPackages':
        return $2.ListCoinPackagesRequest();
      case 'StartPurchase':
        return $2.StartPurchaseRequest();
      case 'ConfirmPurchase':
        return $2.ConfirmPurchaseRequest();
      case 'CancelPurchase':
        return $2.CancelPurchaseRequest();
      case 'GetPurchase':
        return $2.GetPurchaseRequest();
      case 'ListPurchases':
        return $2.ListPurchasesRequest();
      case 'GetDailyBonus':
        return $2.GetDailyBonusRequest();
      case 'ClaimDailyBonus':
        return $2.ClaimDailyBonusRequest();
      case 'GetSpendingLimit':
        return $2.GetSpendingLimitRequest();
      case 'SetSpendingLimit':
        return $2.SetSpendingLimitRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetBalance':
        return getBalance(ctx, request as $2.GetBalanceRequest);
      case 'ListLedgerEntries':
        return listLedgerEntries(ctx, request as $2.ListLedgerEntriesRequest);
      case 'ListCoinPackages':
        return listCoinPackages(ctx, request as $2.ListCoinPackagesRequest);
      case 'StartPurchase':
        return startPurchase(ctx, request as $2.StartPurchaseRequest);
      case 'ConfirmPurchase':
        return confirmPurchase(ctx, request as $2.ConfirmPurchaseRequest);
      case 'CancelPurchase':
        return cancelPurchase(ctx, request as $2.CancelPurchaseRequest);
      case 'GetPurchase':
        return getPurchase(ctx, request as $2.GetPurchaseRequest);
      case 'ListPurchases':
        return listPurchases(ctx, request as $2.ListPurchasesRequest);
      case 'GetDailyBonus':
        return getDailyBonus(ctx, request as $2.GetDailyBonusRequest);
      case 'ClaimDailyBonus':
        return claimDailyBonus(ctx, request as $2.ClaimDailyBonusRequest);
      case 'GetSpendingLimit':
        return getSpendingLimit(ctx, request as $2.GetSpendingLimitRequest);
      case 'SetSpendingLimit':
        return setSpendingLimit(ctx, request as $2.SetSpendingLimitRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => WalletServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => WalletServiceBase$messageJson;
}

abstract class EarningsServiceBase extends $pb.GeneratedService {
  $async.Future<$2.GetEarningsSummaryResponse> getEarningsSummary(
      $pb.ServerContext ctx, $2.GetEarningsSummaryRequest request);
  $async.Future<$2.RequestPayoutResponse> requestPayout(
      $pb.ServerContext ctx, $2.RequestPayoutRequest request);
  $async.Future<$2.CancelPayoutRequestResponse> cancelPayoutRequest(
      $pb.ServerContext ctx, $2.CancelPayoutRequestRequest request);
  $async.Future<$2.ListPayoutRequestsResponse> listPayoutRequests(
      $pb.ServerContext ctx, $2.ListPayoutRequestsRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'GetEarningsSummary':
        return $2.GetEarningsSummaryRequest();
      case 'RequestPayout':
        return $2.RequestPayoutRequest();
      case 'CancelPayoutRequest':
        return $2.CancelPayoutRequestRequest();
      case 'ListPayoutRequests':
        return $2.ListPayoutRequestsRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'GetEarningsSummary':
        return getEarningsSummary(ctx, request as $2.GetEarningsSummaryRequest);
      case 'RequestPayout':
        return requestPayout(ctx, request as $2.RequestPayoutRequest);
      case 'CancelPayoutRequest':
        return cancelPayoutRequest(
            ctx, request as $2.CancelPayoutRequestRequest);
      case 'ListPayoutRequests':
        return listPayoutRequests(ctx, request as $2.ListPayoutRequestsRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json => EarningsServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => EarningsServiceBase$messageJson;
}

abstract class WalletAdminServiceBase extends $pb.GeneratedService {
  $async.Future<$2.ListPayoutQueueResponse> listPayoutQueue(
      $pb.ServerContext ctx, $2.ListPayoutQueueRequest request);
  $async.Future<$2.GetPayoutRequestResponse> getPayoutRequest(
      $pb.ServerContext ctx, $2.GetPayoutRequestRequest request);
  $async.Future<$2.ApprovePayoutResponse> approvePayout(
      $pb.ServerContext ctx, $2.ApprovePayoutRequest request);
  $async.Future<$2.RejectPayoutResponse> rejectPayout(
      $pb.ServerContext ctx, $2.RejectPayoutRequest request);
  $async.Future<$2.MarkPayoutPaidResponse> markPayoutPaid(
      $pb.ServerContext ctx, $2.MarkPayoutPaidRequest request);
  $async.Future<$2.GetUserWalletResponse> getUserWallet(
      $pb.ServerContext ctx, $2.GetUserWalletRequest request);
  $async.Future<$2.ListUserLedgerEntriesResponse> listUserLedgerEntries(
      $pb.ServerContext ctx, $2.ListUserLedgerEntriesRequest request);
  $async.Future<$2.AdjustBalanceResponse> adjustBalance(
      $pb.ServerContext ctx, $2.AdjustBalanceRequest request);
  $async.Future<$2.ListAdjustmentsResponse> listAdjustments(
      $pb.ServerContext ctx, $2.ListAdjustmentsRequest request);
  $async.Future<$2.ListAllCoinPackagesResponse> listAllCoinPackages(
      $pb.ServerContext ctx, $2.ListAllCoinPackagesRequest request);
  $async.Future<$2.SaveCoinPackageResponse> saveCoinPackage(
      $pb.ServerContext ctx, $2.SaveCoinPackageRequest request);

  $pb.GeneratedMessage createRequest($core.String methodName) {
    switch (methodName) {
      case 'ListPayoutQueue':
        return $2.ListPayoutQueueRequest();
      case 'GetPayoutRequest':
        return $2.GetPayoutRequestRequest();
      case 'ApprovePayout':
        return $2.ApprovePayoutRequest();
      case 'RejectPayout':
        return $2.RejectPayoutRequest();
      case 'MarkPayoutPaid':
        return $2.MarkPayoutPaidRequest();
      case 'GetUserWallet':
        return $2.GetUserWalletRequest();
      case 'ListUserLedgerEntries':
        return $2.ListUserLedgerEntriesRequest();
      case 'AdjustBalance':
        return $2.AdjustBalanceRequest();
      case 'ListAdjustments':
        return $2.ListAdjustmentsRequest();
      case 'ListAllCoinPackages':
        return $2.ListAllCoinPackagesRequest();
      case 'SaveCoinPackage':
        return $2.SaveCoinPackageRequest();
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $async.Future<$pb.GeneratedMessage> handleCall($pb.ServerContext ctx,
      $core.String methodName, $pb.GeneratedMessage request) {
    switch (methodName) {
      case 'ListPayoutQueue':
        return listPayoutQueue(ctx, request as $2.ListPayoutQueueRequest);
      case 'GetPayoutRequest':
        return getPayoutRequest(ctx, request as $2.GetPayoutRequestRequest);
      case 'ApprovePayout':
        return approvePayout(ctx, request as $2.ApprovePayoutRequest);
      case 'RejectPayout':
        return rejectPayout(ctx, request as $2.RejectPayoutRequest);
      case 'MarkPayoutPaid':
        return markPayoutPaid(ctx, request as $2.MarkPayoutPaidRequest);
      case 'GetUserWallet':
        return getUserWallet(ctx, request as $2.GetUserWalletRequest);
      case 'ListUserLedgerEntries':
        return listUserLedgerEntries(
            ctx, request as $2.ListUserLedgerEntriesRequest);
      case 'AdjustBalance':
        return adjustBalance(ctx, request as $2.AdjustBalanceRequest);
      case 'ListAdjustments':
        return listAdjustments(ctx, request as $2.ListAdjustmentsRequest);
      case 'ListAllCoinPackages':
        return listAllCoinPackages(
            ctx, request as $2.ListAllCoinPackagesRequest);
      case 'SaveCoinPackage':
        return saveCoinPackage(ctx, request as $2.SaveCoinPackageRequest);
      default:
        throw $core.ArgumentError('Unknown method: $methodName');
    }
  }

  $core.Map<$core.String, $core.dynamic> get $json =>
      WalletAdminServiceBase$json;
  $core.Map<$core.String, $core.Map<$core.String, $core.dynamic>>
      get $messageJson => WalletAdminServiceBase$messageJson;
}
