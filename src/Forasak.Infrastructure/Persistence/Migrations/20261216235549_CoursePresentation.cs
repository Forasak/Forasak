using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Forasak.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class CoursePresentation : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Some installations already have individual columns without this migration ID.
            // Keep their values and let EF record the migration only after all statements succeed.
            migrationBuilder.Sql("""
                ALTER TABLE forasak."ContentItems"
                    ADD COLUMN IF NOT EXISTS "CourseKey" character varying(120),
                    ADD COLUMN IF NOT EXISTS "Instructor" character varying(120);
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CourseKey",
                schema: "forasak",
                table: "ContentItems");

            migrationBuilder.DropColumn(
                name: "Instructor",
                schema: "forasak",
                table: "ContentItems");
        }
    }
}
