<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Plans\V1\AddChecklistItemRequest;
use Tokuly\Sdk\Generated\Plans\V1\AddChecklistItemResponse;
use Tokuly\Sdk\Generated\Plans\V1\AddExpenseRequest;
use Tokuly\Sdk\Generated\Plans\V1\AddExpenseResponse;
use Tokuly\Sdk\Generated\Plans\V1\CancelPlanRequest;
use Tokuly\Sdk\Generated\Plans\V1\CancelPlanResponse;
use Tokuly\Sdk\Generated\Plans\V1\CreatePlanRequest;
use Tokuly\Sdk\Generated\Plans\V1\CreatePlanResponse;
use Tokuly\Sdk\Generated\Plans\V1\GetPlanRequest;
use Tokuly\Sdk\Generated\Plans\V1\GetPlanResponse;
use Tokuly\Sdk\Generated\Plans\V1\GetSplitRequest;
use Tokuly\Sdk\Generated\Plans\V1\GetSplitResponse;
use Tokuly\Sdk\Generated\Plans\V1\InviteToPlanRequest;
use Tokuly\Sdk\Generated\Plans\V1\InviteToPlanResponse;
use Tokuly\Sdk\Generated\Plans\V1\LeavePlanRequest;
use Tokuly\Sdk\Generated\Plans\V1\LeavePlanResponse;
use Tokuly\Sdk\Generated\Plans\V1\ListExpensesRequest;
use Tokuly\Sdk\Generated\Plans\V1\ListExpensesResponse;
use Tokuly\Sdk\Generated\Plans\V1\ListPlansRequest;
use Tokuly\Sdk\Generated\Plans\V1\ListPlansResponse;
use Tokuly\Sdk\Generated\Plans\V1\RemoveChecklistItemRequest;
use Tokuly\Sdk\Generated\Plans\V1\RemoveChecklistItemResponse;
use Tokuly\Sdk\Generated\Plans\V1\RemoveExpenseRequest;
use Tokuly\Sdk\Generated\Plans\V1\RemoveExpenseResponse;
use Tokuly\Sdk\Generated\Plans\V1\RemovePlanParticipantRequest;
use Tokuly\Sdk\Generated\Plans\V1\RemovePlanParticipantResponse;
use Tokuly\Sdk\Generated\Plans\V1\RemoveSettlementRequest;
use Tokuly\Sdk\Generated\Plans\V1\RemoveSettlementResponse;
use Tokuly\Sdk\Generated\Plans\V1\RespondToPlanRequest;
use Tokuly\Sdk\Generated\Plans\V1\RespondToPlanResponse;
use Tokuly\Sdk\Generated\Plans\V1\SetPlanRoleRequest;
use Tokuly\Sdk\Generated\Plans\V1\SetPlanRoleResponse;
use Tokuly\Sdk\Generated\Plans\V1\SettleTransferRequest;
use Tokuly\Sdk\Generated\Plans\V1\SettleTransferResponse;
use Tokuly\Sdk\Generated\Plans\V1\UpdateChecklistItemRequest;
use Tokuly\Sdk\Generated\Plans\V1\UpdateChecklistItemResponse;
use Tokuly\Sdk\Generated\Plans\V1\UpdateExpenseRequest;
use Tokuly\Sdk\Generated\Plans\V1\UpdateExpenseResponse;
use Tokuly\Sdk\Generated\Plans\V1\UpdatePlanRequest;
use Tokuly\Sdk\Generated\Plans\V1\UpdatePlanResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.plans.v1.PlanService`.
 */
final class PlanServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.plans.v1.PlanService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreatePlan' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PlanService/CreatePlan', 'request' => CreatePlanRequest::class, 'response' => CreatePlanResponse::class],
        'GetPlan' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PlanService/GetPlan', 'request' => GetPlanRequest::class, 'response' => GetPlanResponse::class],
        'UpdatePlan' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PlanService/UpdatePlan', 'request' => UpdatePlanRequest::class, 'response' => UpdatePlanResponse::class],
        'CancelPlan' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PlanService/CancelPlan', 'request' => CancelPlanRequest::class, 'response' => CancelPlanResponse::class],
        'ListPlans' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PlanService/ListPlans', 'request' => ListPlansRequest::class, 'response' => ListPlansResponse::class],
        'InviteToPlan' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PlanService/InviteToPlan', 'request' => InviteToPlanRequest::class, 'response' => InviteToPlanResponse::class],
        'RemovePlanParticipant' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PlanService/RemovePlanParticipant', 'request' => RemovePlanParticipantRequest::class, 'response' => RemovePlanParticipantResponse::class],
        'LeavePlan' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PlanService/LeavePlan', 'request' => LeavePlanRequest::class, 'response' => LeavePlanResponse::class],
        'SetPlanRole' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PlanService/SetPlanRole', 'request' => SetPlanRoleRequest::class, 'response' => SetPlanRoleResponse::class],
        'RespondToPlan' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PlanService/RespondToPlan', 'request' => RespondToPlanRequest::class, 'response' => RespondToPlanResponse::class],
        'AddChecklistItem' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PlanService/AddChecklistItem', 'request' => AddChecklistItemRequest::class, 'response' => AddChecklistItemResponse::class],
        'UpdateChecklistItem' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PlanService/UpdateChecklistItem', 'request' => UpdateChecklistItemRequest::class, 'response' => UpdateChecklistItemResponse::class],
        'RemoveChecklistItem' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PlanService/RemoveChecklistItem', 'request' => RemoveChecklistItemRequest::class, 'response' => RemoveChecklistItemResponse::class],
        'AddExpense' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PlanService/AddExpense', 'request' => AddExpenseRequest::class, 'response' => AddExpenseResponse::class],
        'UpdateExpense' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PlanService/UpdateExpense', 'request' => UpdateExpenseRequest::class, 'response' => UpdateExpenseResponse::class],
        'RemoveExpense' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PlanService/RemoveExpense', 'request' => RemoveExpenseRequest::class, 'response' => RemoveExpenseResponse::class],
        'ListExpenses' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PlanService/ListExpenses', 'request' => ListExpensesRequest::class, 'response' => ListExpensesResponse::class],
        'GetSplit' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PlanService/GetSplit', 'request' => GetSplitRequest::class, 'response' => GetSplitResponse::class],
        'SettleTransfer' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PlanService/SettleTransfer', 'request' => SettleTransferRequest::class, 'response' => SettleTransferResponse::class],
        'RemoveSettlement' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PlanService/RemoveSettlement', 'request' => RemoveSettlementRequest::class, 'response' => RemoveSettlementResponse::class],
    ];

    /**
     * @param CreatePlanRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createPlan(CreatePlanRequest|array $request, array $headers = []): CreatePlanResponse
    {
        return $this->callUnary('CreatePlan', $request, CreatePlanRequest::class, CreatePlanResponse::class, $headers);
    }

    /**
     * @param GetPlanRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getPlan(GetPlanRequest|array $request, array $headers = []): GetPlanResponse
    {
        return $this->callUnary('GetPlan', $request, GetPlanRequest::class, GetPlanResponse::class, $headers);
    }

    /**
     * @param UpdatePlanRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updatePlan(UpdatePlanRequest|array $request, array $headers = []): UpdatePlanResponse
    {
        return $this->callUnary('UpdatePlan', $request, UpdatePlanRequest::class, UpdatePlanResponse::class, $headers);
    }

    /**
     * @param CancelPlanRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function cancelPlan(CancelPlanRequest|array $request, array $headers = []): CancelPlanResponse
    {
        return $this->callUnary('CancelPlan', $request, CancelPlanRequest::class, CancelPlanResponse::class, $headers);
    }

    /**
     * @param ListPlansRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPlans(ListPlansRequest|array $request, array $headers = []): ListPlansResponse
    {
        return $this->callUnary('ListPlans', $request, ListPlansRequest::class, ListPlansResponse::class, $headers);
    }

    /**
     * @param InviteToPlanRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function inviteToPlan(InviteToPlanRequest|array $request, array $headers = []): InviteToPlanResponse
    {
        return $this->callUnary('InviteToPlan', $request, InviteToPlanRequest::class, InviteToPlanResponse::class, $headers);
    }

    /**
     * @param RemovePlanParticipantRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removePlanParticipant(RemovePlanParticipantRequest|array $request, array $headers = []): RemovePlanParticipantResponse
    {
        return $this->callUnary('RemovePlanParticipant', $request, RemovePlanParticipantRequest::class, RemovePlanParticipantResponse::class, $headers);
    }

    /**
     * @param LeavePlanRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function leavePlan(LeavePlanRequest|array $request, array $headers = []): LeavePlanResponse
    {
        return $this->callUnary('LeavePlan', $request, LeavePlanRequest::class, LeavePlanResponse::class, $headers);
    }

    /**
     * @param SetPlanRoleRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setPlanRole(SetPlanRoleRequest|array $request, array $headers = []): SetPlanRoleResponse
    {
        return $this->callUnary('SetPlanRole', $request, SetPlanRoleRequest::class, SetPlanRoleResponse::class, $headers);
    }

    /**
     * @param RespondToPlanRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function respondToPlan(RespondToPlanRequest|array $request, array $headers = []): RespondToPlanResponse
    {
        return $this->callUnary('RespondToPlan', $request, RespondToPlanRequest::class, RespondToPlanResponse::class, $headers);
    }

    /**
     * @param AddChecklistItemRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function addChecklistItem(AddChecklistItemRequest|array $request, array $headers = []): AddChecklistItemResponse
    {
        return $this->callUnary('AddChecklistItem', $request, AddChecklistItemRequest::class, AddChecklistItemResponse::class, $headers);
    }

    /**
     * @param UpdateChecklistItemRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateChecklistItem(UpdateChecklistItemRequest|array $request, array $headers = []): UpdateChecklistItemResponse
    {
        return $this->callUnary('UpdateChecklistItem', $request, UpdateChecklistItemRequest::class, UpdateChecklistItemResponse::class, $headers);
    }

    /**
     * @param RemoveChecklistItemRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeChecklistItem(RemoveChecklistItemRequest|array $request, array $headers = []): RemoveChecklistItemResponse
    {
        return $this->callUnary('RemoveChecklistItem', $request, RemoveChecklistItemRequest::class, RemoveChecklistItemResponse::class, $headers);
    }

    /**
     * @param AddExpenseRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function addExpense(AddExpenseRequest|array $request, array $headers = []): AddExpenseResponse
    {
        return $this->callUnary('AddExpense', $request, AddExpenseRequest::class, AddExpenseResponse::class, $headers);
    }

    /**
     * @param UpdateExpenseRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateExpense(UpdateExpenseRequest|array $request, array $headers = []): UpdateExpenseResponse
    {
        return $this->callUnary('UpdateExpense', $request, UpdateExpenseRequest::class, UpdateExpenseResponse::class, $headers);
    }

    /**
     * @param RemoveExpenseRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeExpense(RemoveExpenseRequest|array $request, array $headers = []): RemoveExpenseResponse
    {
        return $this->callUnary('RemoveExpense', $request, RemoveExpenseRequest::class, RemoveExpenseResponse::class, $headers);
    }

    /**
     * @param ListExpensesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listExpenses(ListExpensesRequest|array $request, array $headers = []): ListExpensesResponse
    {
        return $this->callUnary('ListExpenses', $request, ListExpensesRequest::class, ListExpensesResponse::class, $headers);
    }

    /**
     * @param GetSplitRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getSplit(GetSplitRequest|array $request, array $headers = []): GetSplitResponse
    {
        return $this->callUnary('GetSplit', $request, GetSplitRequest::class, GetSplitResponse::class, $headers);
    }

    /**
     * @param SettleTransferRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function settleTransfer(SettleTransferRequest|array $request, array $headers = []): SettleTransferResponse
    {
        return $this->callUnary('SettleTransfer', $request, SettleTransferRequest::class, SettleTransferResponse::class, $headers);
    }

    /**
     * @param RemoveSettlementRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeSettlement(RemoveSettlementRequest|array $request, array $headers = []): RemoveSettlementResponse
    {
        return $this->callUnary('RemoveSettlement', $request, RemoveSettlementRequest::class, RemoveSettlementResponse::class, $headers);
    }
}
