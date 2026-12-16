using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Forasak.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddTeamDisplayOrder : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "DisplayOrder",
                schema: "forasak",
                table: "TeamMembers",
                type: "integer",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DisplayOrder",
                schema: "forasak",
                table: "TeamMembers");
        }
    }
}
