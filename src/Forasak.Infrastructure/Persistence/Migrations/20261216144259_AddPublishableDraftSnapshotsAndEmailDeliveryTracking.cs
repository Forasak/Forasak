using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Forasak.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddPublishableDraftSnapshotsAndEmailDeliveryTracking : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "DraftJson",
                schema: "forasak",
                table: "TeamMembers",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "DraftUpdatedAt",
                schema: "forasak",
                table: "TeamMembers",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "DraftJson",
                schema: "forasak",
                table: "StoryItems",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "DraftUpdatedAt",
                schema: "forasak",
                table: "StoryItems",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "DraftJson",
                schema: "forasak",
                table: "NewsItems",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "DraftUpdatedAt",
                schema: "forasak",
                table: "NewsItems",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "EmailDeliveryAttempts",
                schema: "forasak",
                table: "Inquiries",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "EmailDeliveryStatus",
                schema: "forasak",
                table: "Inquiries",
                type: "text",
                nullable: false,
                defaultValue: "Pending");

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "EmailLastAttemptAt",
                schema: "forasak",
                table: "Inquiries",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "DraftJson",
                schema: "forasak",
                table: "ContentItems",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "DraftUpdatedAt",
                schema: "forasak",
                table: "ContentItems",
                type: "timestamp with time zone",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DraftJson",
                schema: "forasak",
                table: "TeamMembers");

            migrationBuilder.DropColumn(
                name: "DraftUpdatedAt",
                schema: "forasak",
                table: "TeamMembers");

            migrationBuilder.DropColumn(
                name: "DraftJson",
                schema: "forasak",
                table: "StoryItems");

            migrationBuilder.DropColumn(
                name: "DraftUpdatedAt",
                schema: "forasak",
                table: "StoryItems");

            migrationBuilder.DropColumn(
                name: "DraftJson",
                schema: "forasak",
                table: "NewsItems");

            migrationBuilder.DropColumn(
                name: "DraftUpdatedAt",
                schema: "forasak",
                table: "NewsItems");

            migrationBuilder.DropColumn(
                name: "EmailDeliveryAttempts",
                schema: "forasak",
                table: "Inquiries");

            migrationBuilder.DropColumn(
                name: "EmailDeliveryStatus",
                schema: "forasak",
                table: "Inquiries");

            migrationBuilder.DropColumn(
                name: "EmailLastAttemptAt",
                schema: "forasak",
                table: "Inquiries");

            migrationBuilder.DropColumn(
                name: "DraftJson",
                schema: "forasak",
                table: "ContentItems");

            migrationBuilder.DropColumn(
                name: "DraftUpdatedAt",
                schema: "forasak",
                table: "ContentItems");
        }
    }
}
