#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

PRODUCTION_URL="${PRODUCTION_URL:-https://www.hakhant.com}"
LAST_DEPLOYMENT_ID=""

if [[ -t 1 ]]; then
  BOLD="$(printf '\033[1m')"
  GREEN="$(printf '\033[32m')"
  YELLOW="$(printf '\033[33m')"
  RED="$(printf '\033[31m')"
  RESET="$(printf '\033[0m')"
else
  BOLD=""
  GREEN=""
  YELLOW=""
  RED=""
  RESET=""
fi

info() { printf '%s==>%s %s\n' "$BOLD" "$RESET" "$*"; }
success() { printf '%s✓%s %s\n' "$GREEN" "$RESET" "$*"; }
warn() { printf '%s!%s %s\n' "$YELLOW" "$RESET" "$*" >&2; }
die() { printf '%sError:%s %s\n' "$RED" "$RESET" "$*" >&2; exit 1; }

usage() {
  cat <<'EOF'
Portfolio release helper

Usage:
  ./scripts/release.sh preview
  ./scripts/release.sh merge
  ./scripts/release.sh promote [deployment-id-or-url]
  ./scripts/release.sh push "commit message"
  ./scripts/release.sh ship "commit message"

Commands:
  preview, deploy   Deploy the current directory to a Vercel Preview.
  merge             Merge the current branch into `main` and push `main`.
  promote           Promote a deployment to Production.
                    Defaults to the latest READY Preview deployment.
  push, commit      Commit all changes and push the current branch to origin.
  ship              Run checks, commit/push, merge into `main`, deploy a
                    Preview from `main`, then promote that exact deployment
                    to Production.
  help              Show this help.

Examples:
  ./scripts/release.sh preview
  ./scripts/release.sh merge
  ./scripts/release.sh promote dpl_abc123
  ./scripts/release.sh push "feat: refresh homepage hero"
  ./scripts/release.sh ship "feat: add project case study"

Environment:
  SKIP_CHECKS=1    Skip lint and type checks during `ship`.
  PRODUCTION_URL   URL shown after promotion (default: https://www.hakhant.com).

NPM shortcuts:
  npm run release -- preview
  npm run release:merge
  npm run release:promote -- dpl_abc123
  npm run release:ship -- "feat: update portfolio"
EOF
}

ensure_vercel() {
  command -v npx >/dev/null 2>&1 || die "npx is required. Install Node.js first."
  if [[ ! -f .vercel/project.json ]]; then
    die "This directory is not linked to Vercel. Run: npx vercel link --project portfolio"
  fi
  if ! npx vercel whoami >/dev/null 2>&1; then
    die "Vercel CLI is not logged in. Run: npx vercel login"
  fi
}

ensure_git() {
  command -v git >/dev/null 2>&1 || die "git is required."
  git rev-parse --is-inside-work-tree >/dev/null 2>&1 || die "This directory is not a Git repository."
  git remote get-url origin >/dev/null 2>&1 || die "No 'origin' remote is configured."
}

parse_deployment() {
  node -e '
    let input = "";
    process.stdin.on("data", (chunk) => { input += chunk; });
    process.stdin.on("end", () => {
      try {
        const start = input.indexOf("{");
        if (start === -1) throw new Error("No JSON found in Vercel output.");
        const payload = JSON.parse(input.slice(start));
        const deployment = payload.deployment || payload;
        const id = deployment.id || deployment.uid;
        const url = deployment.url || "";
        if (!id) throw new Error("Deployment ID missing from Vercel output.");
        process.stdout.write(`${id}\t${url}`);
      } catch (error) {
        console.error(error instanceof Error ? error.message : String(error));
        process.exit(1);
      }
    });
  '
}

parse_latest_preview() {
  node -e '
    let input = "";
    process.stdin.on("data", (chunk) => { input += chunk; });
    process.stdin.on("end", () => {
      try {
        const start = input.indexOf("{");
        if (start === -1) throw new Error("No JSON found in Vercel output.");
        const payload = JSON.parse(input.slice(start));
        const deployment = payload.deployments && payload.deployments[0];
        const id = deployment && (deployment.id || deployment.url);
        if (!id) throw new Error("No READY preview deployment found.");
        process.stdout.write(String(id));
      } catch (error) {
        console.error(error instanceof Error ? error.message : String(error));
        process.exit(1);
      }
    });
  '
}

run_checks() {
  info "Running lint and TypeScript checks..."
  npm run lint
  npx tsc --noEmit
  success "Checks passed."
}

push_changes() {
  local message="${1:-}"
  [[ -n "$message" ]] || die 'A commit message is required. Example: ./scripts/release.sh push "feat: update site"'

  ensure_git
  local branch
  branch="$(git symbolic-ref --quiet --short HEAD)" || die "Cannot push from a detached HEAD. Check out a branch first."
  if [[ "$branch" != "main" ]]; then
    warn "Current branch is '$branch' (Vercel's Production Branch is 'main')."
    warn "This push updates origin/$branch only; run merge or ship to update main."
  fi

  git add -A
  if git diff --cached --quiet; then
    info "No file changes to commit."
  else
    info "Committing changes with message: $message"
    git commit -m "$message"
  fi

  info "Pushing current branch to origin..."
  if git rev-parse --abbrev-ref --symbolic-full-name '@{u}' >/dev/null 2>&1; then
    git push
  else
    git push -u origin "$branch"
  fi
  success "Git push complete."
}

merge_into_main() {
  ensure_git
  local source
  source="$(git symbolic-ref --quiet --short HEAD)" || die "Cannot merge from a detached HEAD. Check out a branch first."

  if [[ -n "$(git status --porcelain)" ]]; then
    die "Working tree has uncommitted changes. Run push or commit before merging into main."
  fi

  info "Fetching origin/main..."
  git fetch origin main

  if [[ "$source" == "main" ]]; then
    if ! git merge --ff-only origin/main; then
      die "Local main has diverged from origin/main. Reconcile main before releasing."
    fi
    info "Pushing main to origin..."
    git push origin main
    success "main is up to date and pushed."
    return
  fi

  if git show-ref --verify --quiet refs/heads/main; then
    git switch main
    if ! git merge --ff-only origin/main; then
      git switch "$source" || true
      die "Local main has diverged from origin/main. Reconcile main before releasing."
    fi
  else
    info "Creating local main from origin/main..."
    git switch --track -c main origin/main
  fi

  info "Merging '$source' into main..."
  if ! git merge --no-edit "$source"; then
    warn "Resolve the conflict on main, commit the merge, then run: git push origin main"
    warn "To abandon the merge: git merge --abort && git switch $source"
    die "Merge of '$source' into 'main' failed."
  fi

  info "Pushing main to origin..."
  git push origin main
  success "Merged '$source' into main and pushed main."
}

deploy_preview() {
  ensure_vercel
  info "Deploying a Vercel Preview..."
  local output
  if ! output="$(npx vercel deploy --yes --non-interactive --json)"; then
    die "Preview deployment failed. Review the Vercel output above and try again."
  fi
  local deployment_info
  deployment_info="$(printf '%s' "$output" | parse_deployment)" || die "Could not read the deployment ID from Vercel output."

  LAST_DEPLOYMENT_ID="${deployment_info%%$'\t'*}"
  local deployment_url="${deployment_info#*$'\t'}"
  success "Preview ready: $LAST_DEPLOYMENT_ID"
  if [[ -n "$deployment_url" ]]; then
    printf '    https://%s\n' "${deployment_url#https://}"
  fi
}

promote_deployment() {
  local target="${1:-}"
  ensure_vercel

  if [[ -z "$target" ]]; then
    info "Looking up the latest READY Preview deployment..."
    local list_output
    if ! list_output="$(npx vercel list --json --environment preview --status READY --limit 1)"; then
      die "Could not list preview deployments."
    fi
    target="$(printf '%s' "$list_output" | parse_latest_preview)" || die "No READY preview deployment was found. Deploy one with: ./scripts/release.sh preview"
    info "Using latest READY Preview: $target"
  fi

  info "Promoting $target to Production..."
  if ! npx vercel promote "$target" --yes --non-interactive; then
    die "Production promotion failed."
  fi
  success "Promoted to Production: $PRODUCTION_URL"
}

run_ship() {
  local message="${1:-}"
  [[ -n "$message" ]] || die 'A commit message is required. Example: ./scripts/release.sh ship "feat: update portfolio"'
  ensure_git
  ensure_vercel

  local source_branch
  source_branch="$(git symbolic-ref --quiet --short HEAD)" || die "Cannot release from a detached HEAD. Check out a branch first."

  if [[ "${SKIP_CHECKS:-0}" != "1" ]]; then
    run_checks
  else
    warn "SKIP_CHECKS=1 set; skipping lint and type checks."
  fi

  push_changes "$message"
  merge_into_main
  deploy_preview
  promote_deployment "$LAST_DEPLOYMENT_ID"

  if [[ "$source_branch" != "main" ]]; then
    info "Switching back to '$source_branch'..."
    git switch "$source_branch"
  fi
  success "Release complete: pushed, merged to main, deployed, and promoted to Production."
}

main() {
  local command="${1:-help}"
  shift || true

  case "$command" in
    preview|deploy)
      deploy_preview
      ;;
    merge)
      merge_into_main
      ;;
    promote|production)
      promote_deployment "${1:-}"
      ;;
    push|commit)
      push_changes "${1:-}"
      ;;
    ship)
      run_ship "${1:-}"
      ;;
    help|-h|--help)
      usage
      ;;
    *)
      warn "Unknown command: $command"
      usage
      exit 1
      ;;
  esac
}

main "$@"
