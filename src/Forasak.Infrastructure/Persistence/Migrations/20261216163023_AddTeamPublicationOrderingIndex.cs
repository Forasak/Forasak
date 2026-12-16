using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Forasak.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddTeamPublicationOrderingIndex : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateIndex(
                name: "IX_TeamMembers_Status_DisplayOrder_NameEn",
                schema: "forasak",
                table: "TeamMembers",
                columns: new[] { "Status", "DisplayOrder", "NameEn" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_TeamMembers_Status_DisplayOrder_NameEn",
                schema: "forasak",
                table: "TeamMembers");
        }
    }
}
