#!/bin/bash
# Install project-memory skill globally for Claude Code

set -e

SKILL_NAME="project-memory"
SKILL_DIR="$HOME/.claude/skills/$SKILL_NAME"

echo "Installing $SKILL_NAME skill..."

# Create skills directory if it doesn't exist
mkdir -p "$HOME/.claude/skills"

# Remove old installation if exists
if [ -d "$SKILL_DIR" ]; then
    echo "Removing existing installation..."
    rm -rf "$SKILL_DIR"
fi

# Copy skill to global location
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cp -r "$SCRIPT_DIR" "$SKILL_DIR"

# Remove install script and git from installed copy
rm -f "$SKILL_DIR/install.sh"
rm -rf "$SKILL_DIR/.git"

echo ""
echo "✓ Skill installed to: $SKILL_DIR"
echo ""
echo "Usage:"
echo "  1. Open Claude Code in any project"
echo "  2. Run: /project-memory"
echo "  3. The skill will set up .project_memory/ and hooks"
echo ""
echo "To verify installation:"
echo "  ls ~/.claude/skills/$SKILL_NAME"
