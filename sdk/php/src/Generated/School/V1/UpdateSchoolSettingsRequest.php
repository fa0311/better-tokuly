<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.UpdateSchoolSettingsRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateSchoolSettingsRequest extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.UpdateSchoolSettingsRequest';

    public ?int $class_soon_minutes = null;
    /** @var string|int|null StudyVisibility name */
    public string|int|null $study_visibility = null;
    public ?bool $share_study_activity = null;
    public ?bool $join_ranking = null;
    public ?bool $cheer_notifications = null;
    public ?int $daily_goal_minutes = null;
    public ?PomodoroConfig $pomodoro = null;
    public ?bool $assignment_reminders = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['class_soon_minutes', 'classSoonMinutes', 1, 'int32', 'optional', null],
        ['study_visibility', 'studyVisibility', 2, 'enum', 'optional', ['enum', StudyVisibility::class]],
        ['share_study_activity', 'shareStudyActivity', 3, 'bool', 'optional', null],
        ['join_ranking', 'joinRanking', 4, 'bool', 'optional', null],
        ['cheer_notifications', 'cheerNotifications', 5, 'bool', 'optional', null],
        ['daily_goal_minutes', 'dailyGoalMinutes', 6, 'int32', 'optional', null],
        ['pomodoro', 'pomodoro', 7, 'message', 'optional', ['message', PomodoroConfig::class]],
        ['assignment_reminders', 'assignmentReminders', 8, 'bool', 'optional', null],
        ];
    }
}
