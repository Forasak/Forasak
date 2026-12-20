using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Forasak.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class WelcomeQueueAndFeedbackName : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Some installations already have individual columns without this migration ID.
            // Keep their values and let EF record the migration only after all statements succeed.
            migrationBuilder.Sql("""
                ALTER TABLE forasak."Subscribers"
                    ADD COLUMN IF NOT EXISTS "WelcomeAttempts" integer NOT NULL DEFAULT 0,
                    ADD COLUMN IF NOT EXISTS "WelcomeDueAt" timestamp with time zone;

                ALTER TABLE forasak."FeedbackResponses"
                    ADD COLUMN IF NOT EXISTS "Name" character varying(100);

                CREATE INDEX IF NOT EXISTS "IX_Subscribers_WelcomeDueAt"
                    ON forasak."Subscribers" ("WelcomeDueAt");
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Subscribers_WelcomeDueAt",
                schema: "forasak",
                table: "Subscribers");

            migrationBuilder.DropColumn(
                name: "WelcomeAttempts",
                schema: "forasak",
                table: "Subscribers");

            migrationBuilder.DropColumn(
                name: "WelcomeDueAt",
                schema: "forasak",
                table: "Subscribers");

            migrationBuilder.DropColumn(
                name: "Name",
                schema: "forasak",
                table: "FeedbackResponses");
        }
    }
}
