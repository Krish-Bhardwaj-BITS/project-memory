#!/bin/bash
# Install project-memory skill locally to the current project directory
# This keeps the skill and memory contained within the project, not global

set -e

SKILL_NAME="project-memory"
LOCAL_SKILL_DIR=".claude/skills/$SKILL_NAME"

echo "Installing $SKILL_NAME skill locally to this project..."

# Get the directory where this script lives (the skill source)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Create local skills directory
mkdir -p ".claude/skills"

# Remove old local installation if exists
if [ -d "$LOCAL_SKILL_DIR" ]; then
    echo "Removing existing local installation..."
    rm -rf "$LOCAL_SKILL_DIR"
fi

# Copy skill to local project location
cp -r "$SCRIPT_DIR" "$LOCAL_SKILL_DIR"

# Remove install scripts and git from installed copy
rm -f "$LOCAL_SKILL_DIR/install.sh"
rm -f "$LOCAL_SKILL_DIR/install-local.sh"
rm -rf "$LOCAL_SKILL_DIR/.git"

echo ""
echo "Skill installed locally to: $LOCAL_SKILL_DIR"
echo ""
echo "Next steps:"
echo "  1. Open Claude Code in this project"
echo "  2. Run: /project-memory"
echo "  3. The skill will set up .project_memory/ and hooks"
echo ""
echo "This installation is LOCAL to this project only."
echo "Other projects will not see this skill unless you install it there too."
echo ""
echo "To verify installation:"
echo "  ls $LOCAL_SKILL_DIR"
