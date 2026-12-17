'use client';

import { useMemo, useState, type PropsWithChildren } from 'react';
import { SearchIcon, ShieldCheckIcon, SparklesIcon, XIcon } from 'lucide-react';
import { OptimaIcon } from '@components/optima/OptimaIcon';
import { Button } from '@ds/optima/button';
import { cn } from '@ds/optima/cn';
import { CopyButton } from '@ds/optima/copy-button';
import { DataCell, DataHeader, DataRow, DataTable } from '@ds/optima/data-table';
import { SegmentedControl, type SegmentedOption } from '@ds/optima/segmented-control';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@ds/optima/tabs';
import referenceJson from '../reference.json';
import { CLI_INSTALL } from '../lib/cli-install';
import styles from './CliDocs.module.css';

type CliArgument = {
  name: string;
  help: string | null;
  values: string[];
};

type CliOption = {
  flag: string;
  help: string | null;
  default: string | null;
  values: string[];
  required: boolean;
};

type CliCommand = {
  name: string;
  about: string | null;
  usage: string[];
  arguments: CliArgument[];
  options: CliOption[];
  after_help: string | null;
};

type CliExitCode = {
  code: number;
  errors: string[];
};

type CliReference = {
  about: string | null;
  global_options: CliOption[];
  commands: CliCommand[];
  exit_codes: CliExitCode[];
};

type GroupId = 'auth' | 'benchmarks' | 'runs' | 'setup' | 'other';

type CommandGroupMeta = {
  id: GroupId;
  title: string;
  shortLabel: string;
  summary: string;
};

type CommandGroup = CommandGroupMeta & {
  commands: CliCommand[];
};

type OverviewLink = {
  id: string;
  label: string;
};

type EnvVarRow = {
  name: string;
  description: string;
};

const REFERENCE = referenceJson as CliReference;

const OVERVIEW_LINKS: readonly OverviewLink[] = [
  { id: 'install-and-sign-in', label: 'Install and sign in' },
  { id: 'coding-agents', label: 'Coding agents' },
  { id: 'command-overview', label: 'Command overview' },
  { id: 'output-and-errors', label: 'Output and errors' },
  { id: 'configuration', label: 'Credentials and environment' },
  { id: 'command-reference', label: 'Command reference' },
];

const GROUP_DEFINITIONS: readonly CommandGroupMeta[] = [
  {
    id: 'auth',
    title: 'Sign in and account',
    shortLabel: 'Account',
    summary: 'Sign in, check the active organization and credit balance, and list available models.',
  },
  {
    id: 'benchmarks',
    title: 'Benchmarks and drafts',
    shortLabel: 'Benchmarks',
    summary: 'List benchmarks and tasks, create or import drafts, save, copy, edit, delete, and manage auto-runs.',
  },
  {
    id: 'runs',
    title: 'Runs and results',
    shortLabel: 'Runs',
    summary:
      'Dry-run or launch evaluations, watch progress, read or compare results, manage runs, and browse recent runs in the terminal.',
  },
  {
    id: 'setup',
    title: 'Coding agents and setup',
    shortLabel: 'Setup',
    summary: 'Print or install the agent skill and workflow guides, update the binary, and generate shell completions.',
  },
  {
    id: 'other',
    title: 'Other commands',
    shortLabel: 'Other',
    summary: 'Additional commands exported by the CLI.',
  },
];

const COMMAND_GROUP_BY_NAME: Readonly<Record<string, GroupId>> = {
  'optima login': 'auth',
  'optima logout': 'auth',
  'optima whoami': 'auth',
  'optima account': 'auth',
  'optima models': 'auth',
  'optima benchmarks': 'benchmarks',
  'optima benchmarks auto-runs': 'benchmarks',
  'optima benchmarks auto-runs off': 'benchmarks',
  'optima create': 'benchmarks',
  'optima import': 'benchmarks',
  'optima save': 'benchmarks',
  'optima copy': 'benchmarks',
  'optima edit': 'benchmarks',
  'optima delete': 'benchmarks',
  'optima launch': 'runs',
  'optima dry-run': 'runs',
  'optima runs': 'runs',
  'optima runs delete': 'runs',
  'optima watch': 'runs',
  'optima results': 'runs',
  'optima compare': 'runs',
  'optima stop': 'runs',
  'optima skip-votes': 'runs',
  'optima tui': 'runs',
  'optima skill': 'setup',
  'optima skill show': 'setup',
  'optima skill install': 'setup',
  'optima update': 'setup',
  'optima completions': 'setup',
};

const EXIT_CODE_MEANING: Readonly<Record<number, string>> = {
  0: 'Command completed.',
  1: 'Unexpected error, changed draft, or update/release refusal.',
  2: 'Invalid usage, missing or ambiguous target, or disallowed state.',
  3: 'Confirmation required or declined (such as a launch quote or delete confirmation).',
  4: 'Estimated cost changed or exceeded --max-amount.',
  5: 'Insufficient organization credit.',
  6: 'Not signed in, authentication failed, missing scope, or feature not enabled.',
  7: 'Local file refused or draft incomplete.',
  8: 'Network failure or request not completed.',
  9: 'Run or grading failed, stopped, or did not start.',
  10: 'Timed out waiting; any remote run continues.',
  11: 'CLI version is too old; run optima update.',
  12: 'Rate limited; wait and retry.',
  130: 'Interrupted by signal (Ctrl+C).',
};

const ENV_VARS: readonly EnvVarRow[] = [
  {
    name: 'OPTIMA_CONFIG_DIR',
    description:
      'Absolute path to the directory holding credentials.json and update-check.json. Overrides XDG_CONFIG_HOME and OS defaults (~/.config/optima, or %APPDATA%\\optima on Windows).',
  },
  {
    name: 'XDG_CONFIG_HOME',
    description:
      'When absolute and OPTIMA_CONFIG_DIR is unset, credentials and update-check cache live under $XDG_CONFIG_HOME/optima.',
  },
  {
    name: 'OPTIMA_INSTALL_DIR',
    description:
      'Install directory for install-cli.sh and install-cli.ps1 (defaults to ~/.local/bin, or %USERPROFILE%\\.local\\bin on Windows).',
  },
  {
    name: 'OPTIMA_NO_UPDATE_CHECK',
    description: 'Any non-empty value turns off the daily GitHub release check.',
  },
  {
    name: 'CI',
    description: 'Any non-empty value also turns off the daily update check.',
  },
  {
    name: 'BROWSER',
    description:
      'Browser executable used by optima login instead of open (macOS), xdg-open (Linux), or rundll32 (Windows).',
  },
];

const WHOAMI_JSON_EXAMPLE = `{
  "email": "ada@acme.example",
  "org": {
    "id": "org_01",
    "name": "Acme"
  }
}`;

const ERROR_JSON_EXAMPLE = `{
  "error": {
    "code": "not_signed_in",
    "message": "Not logged in\\nLogin command: optima login"
  }
}`;

const ALL_GROUPS = groupCommands(REFERENCE.commands);

export function CliDocs() {
  const [selectedGroup, setSelectedGroup] = useState<'all' | GroupId>('all');
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();

  const filteredGroups = useMemo(
    () =>
      ALL_GROUPS.filter((group) => selectedGroup === 'all' || group.id === selectedGroup)
        .map((group) => ({
          ...group,
          commands:
            normalizedQuery.length === 0
              ? group.commands
              : group.commands.filter((command) => matchesQuery(command, normalizedQuery)),
        }))
        .filter((group) => group.commands.length > 0),
    [selectedGroup, normalizedQuery]
  );

  const visibleCount = filteredGroups.reduce((total, group) => total + group.commands.length, 0);

  const groupFilterOptions: readonly SegmentedOption<'all' | GroupId>[] = useMemo(
    () => [
      { value: 'all', label: `All (${REFERENCE.commands.length})` },
      ...ALL_GROUPS.map((group) => ({
        value: group.id,
        label: group.shortLabel,
      })),
    ],
    []
  );

  const agentPrompt = fallbackAgentPrompt();
  const hasExitZero = REFERENCE.exit_codes.some((entry) => entry.code === 0);

  const revealAnchor = (targetId: string) => {
    if (selectedGroup === 'all' && normalizedQuery.length === 0) return;
    setSelectedGroup('all');
    setQuery('');
    window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView();
    });
  };

  return (
    <div className="ds-bg-canvas">
      <header className={styles.hero}>
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-4">
              <div className="flex items-center gap-2.5">
                <span aria-hidden className={styles.brandMark}>
                  <OptimaIcon className="h-3 w-auto" />
                </span>
                <span className={cn('ds-type-overline-10', styles.eyebrow)}>Optima · Command-line interface</span>
              </div>

              <div className="space-y-2">
                <h1 className={styles.heroTitle}>Optima CLI</h1>
                {REFERENCE.about != null && (
                  <p className="ds-text-muted ds-type-body-14 sm:text-base">{ensurePeriod(REFERENCE.about)}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <MetaBadge label="Binary" value="optima" mono />
                <MetaBadge label="Commands" value={String(REFERENCE.commands.length)} />
                <MetaBadge label="Machine output" value="--json" mono />
                <MetaBadge label="Platforms" value="macOS (Apple Silicon) · Linux · Windows x64" />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
              <Button variant="primary" size="md" asChild>
                <a href="#command-reference">Command reference</a>
              </Button>
              <Button variant="tint" size="md" asChild>
                <a href="#coding-agents">Coding agents</a>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="border-b ds-border-subtle ds-bg-canvas px-4 py-2.5 sm:px-6 lg:hidden">
        <nav aria-label="On this page" className="flex items-center gap-2 overflow-x-auto">
          {OVERVIEW_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className={cn(
                'ds-type-caption-11 ds-outline-focus focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
                styles.mobileJump
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
        <div className="lg:grid lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:items-start lg:gap-10">
          <SidebarNav groups={ALL_GROUPS} onSelectReference={revealAnchor} />

          <div className="min-w-0 max-w-4xl space-y-12">
            <DocSection id="install-and-sign-in" title="Install and sign in" divided={false}>
              <p className="ds-text-default ds-type-body-14 leading-relaxed">
                Install the <InlineCode>optima</InlineCode> binary with the script for your shell. Both installers
                verify the download against <InlineCode>SHA256SUMS</InlineCode> and place the binary in{' '}
                <InlineCode>~/.local/bin</InlineCode> (<InlineCode>%USERPROFILE%\.local\bin</InlineCode> on Windows), or
                in <InlineCode>OPTIMA_INSTALL_DIR</InlineCode>.
              </p>

              <Tabs defaultValue="unix">
                <TabsList aria-label="Install platform">
                  <TabsTrigger value="unix">macOS and Linux</TabsTrigger>
                  <TabsTrigger value="windows">Windows (PowerShell)</TabsTrigger>
                </TabsList>
                <TabsContent value="unix" className="space-y-2.5 pt-3">
                  <TerminalBlock label="Shell" code={CLI_INSTALL.unix} prompt primaryCopy />
                  <p className="ds-text-muted ds-type-ui-13">
                    Supports macOS on Apple Silicon (no Intel Mac build) and Linux on <InlineCode>x86_64</InlineCode> or{' '}
                    <InlineCode>arm64</InlineCode>.
                  </p>
                </TabsContent>
                <TabsContent value="windows" className="space-y-2.5 pt-3">
                  <TerminalBlock label="PowerShell" code={CLI_INSTALL.windows} prompt primaryCopy />
                  <p className="ds-text-muted ds-type-ui-13">
                    Supports 64-bit Windows (<InlineCode>x86_64</InlineCode>, also runs under emulation on Windows on
                    Arm) and adds the install folder to your user <InlineCode>PATH</InlineCode>.
                  </p>
                </TabsContent>
              </Tabs>

              <div className="space-y-3 pt-2">
                <h3 className="ds-text-default ds-type-body-14 font-medium">Sign in from the terminal</h3>
                <p className="ds-text-default ds-type-body-14 leading-relaxed">
                  Run <InlineCode>optima login</InlineCode> to sign in through your browser. On a remote host or SSH
                  session without a local browser, pass <InlineCode>--no-browser</InlineCode> to print a sign-in link
                  and paste the code back in an interactive terminal.
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <TerminalBlock label="Sign in" code="optima login" prompt />
                  <TerminalBlock label="Verify session" code="optima whoami --json" prompt />
                </div>
                <TerminalBlock label="JSON · optima whoami --json" code={WHOAMI_JSON_EXAMPLE} accent="success" />
                <p className="ds-text-muted ds-type-ui-13">
                  Credentials refresh automatically before expiry. Run <InlineCode>optima logout</InlineCode> to revoke
                  the refresh token and remove the local file, or <InlineCode>optima update</InlineCode> to upgrade to
                  the latest release.
                </p>
              </div>
            </DocSection>

            <DocSection id="coding-agents" title="Coding agents">
              <p className="ds-text-default ds-type-body-14 leading-relaxed">
                <InlineCode>optima</InlineCode> ships with bundled workflow guides and an Agent Skills entry point for
                coding agents such as Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot, OpenCode, Windsurf, Cline,
                Zed and Warp.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className={cn('gap-3 p-4', styles.guideCard)}>
                  <div className="space-y-1.5">
                    <p className={cn('ds-type-overline-10', styles.eyebrow)}>No install or sign-in</p>
                    <p className="ds-text-default ds-type-body-14 font-medium">Workflow guides</p>
                    <p className="ds-text-muted ds-type-ui-13">
                      Print a workflow guide directly for an agent to follow on a single task.
                    </p>
                  </div>
                  <div className="mt-auto">
                    <TerminalBlock
                      label="Shell"
                      code={['optima skill show build-eval', 'optima skill show hillclimb'].join('\n')}
                      prompt
                    />
                  </div>
                </div>

                <div className={cn('gap-3 p-4', styles.guideCard)}>
                  <div className="space-y-1.5">
                    <p className={cn('ds-type-overline-10', styles.eyebrow)}>Agent Skills</p>
                    <p className="ds-text-default ds-type-body-14 font-medium">Install the skill</p>
                    <p className="ds-text-muted ds-type-ui-13">
                      Preview destinations first, then write to <InlineCode>~/.agents/skills/optima</InlineCode> and
                      detected agent folders (or one folder with <InlineCode>--dir</InlineCode>).
                    </p>
                  </div>
                  <div className="mt-auto">
                    <TerminalBlock
                      label="Shell"
                      code={['optima skill install --preview', 'optima skill install'].join('\n')}
                      prompt
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 ds-rounded-lg border ds-border-agent ds-bg-agent-tint p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 ds-text-accent ds-type-label-12">
                    <SparklesIcon aria-hidden className="h-3.5 w-3.5" />
                    <span>Agent setup prompt</span>
                  </div>
                  <CopyButton text={agentPrompt} label="Copy prompt" variant="tint" fill />
                </div>
                <pre className="overflow-x-auto whitespace-pre-wrap break-words font-mono ds-text-default ds-type-ui-13 leading-relaxed">
                  {agentPrompt}
                </pre>
              </div>

              <div className={cn('space-y-1.5', styles.spendCallout)}>
                <div className="flex items-center gap-1.5 ds-type-label-12">
                  <ShieldCheckIcon aria-hidden className={cn('h-4 w-4 shrink-0', styles.eyebrow)} />
                  <p className={styles.spendTitle}>Spend confirmation</p>
                </div>
                <p className="ds-text-default ds-type-ui-13 leading-relaxed">
                  <InlineCode>optima launch</InlineCode> and <InlineCode>optima dry-run</InlineCode> exit with code{' '}
                  <InlineCode>3</InlineCode> (<InlineCode>needs_amount</InlineCode> when billing is on,{' '}
                  <InlineCode>needs_yes</InlineCode> when billing is off) and return an estimated total with a
                  confirmation command carrying <InlineCode>--amount</InlineCode> and{' '}
                  <InlineCode>--idempotency-key</InlineCode>, unless an explicit ceiling is passed with{' '}
                  <InlineCode>--max-amount</InlineCode>.
                </p>
              </div>
            </DocSection>

            <DocSection id="command-overview" title="Command overview">
              <p className="ds-text-default ds-type-body-14 leading-relaxed">
                Every command accepts <InlineCode>--help</InlineCode>, and <InlineCode>optima --version</InlineCode>{' '}
                prints the installed version. Select a command below to jump to its full reference entry.
              </p>

              <div className="overflow-hidden ds-rounded-lg border ds-border-subtle ds-bg-surface">
                <DataTable>
                  <thead>
                    <tr>
                      <DataHeader scope="col">Group</DataHeader>
                      <DataHeader scope="col">Commands</DataHeader>
                      <DataHeader scope="col">Scope</DataHeader>
                    </tr>
                  </thead>
                  <tbody>
                    {ALL_GROUPS.map((group) => (
                      <DataRow key={group.id}>
                        <DataCell emphasis="primary" className="whitespace-nowrap align-top">
                          <a
                            href={`#group-${group.id}`}
                            onClick={() => revealAnchor(`group-${group.id}`)}
                            className={cn(
                              'font-medium ds-outline-focus focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
                              styles.mintLink
                            )}
                          >
                            {group.title}
                          </a>
                        </DataCell>
                        <DataCell className="align-top">
                          <div className="flex flex-wrap gap-1.5">
                            {group.commands.map((command) => {
                              const targetId = commandAnchorId(command.name);
                              return (
                                <a
                                  key={command.name}
                                  href={`#${targetId}`}
                                  onClick={() => revealAnchor(targetId)}
                                  className={cn(
                                    'font-mono ds-type-caption-11 ds-outline-focus focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
                                    styles.commandPill
                                  )}
                                >
                                  {shortCommandName(command.name)}
                                </a>
                              );
                            })}
                          </div>
                        </DataCell>
                        <DataCell emphasis="muted" className="align-top">
                          {group.summary}
                        </DataCell>
                      </DataRow>
                    ))}
                  </tbody>
                </DataTable>
              </div>
            </DocSection>

            <DocSection id="output-and-errors" title="Output, errors and exit codes">
              <div className="space-y-3">
                <p className="ds-text-default ds-type-body-14 leading-relaxed">
                  In default text mode, command output writes to <InlineCode>stdout</InlineCode> and errors write to{' '}
                  <InlineCode>stderr</InlineCode>. On exit codes <InlineCode>1</InlineCode> and{' '}
                  <InlineCode>8</InlineCode>, text errors include the <InlineCode>request_id</InlineCode> when a server
                  request was sent.
                </p>
                <p className="ds-text-default ds-type-body-14 leading-relaxed">
                  With <InlineCode>--json</InlineCode>, both successes and errors write a single JSON object to{' '}
                  <InlineCode>stdout</InlineCode> (<InlineCode>stderr</InlineCode> stays empty for the result; if an
                  update notice is enabled and due after exit <InlineCode>0</InlineCode>, it writes to{' '}
                  <InlineCode>stderr</InlineCode>). Failures use the <InlineCode>error</InlineCode> object below, with
                  top-level <InlineCode>org</InlineCode>, <InlineCode>request_id</InlineCode>, and error-specific detail
                  fields included when present.
                </p>
                <TerminalBlock label="JSON · error response on stdout" code={ERROR_JSON_EXAMPLE} accent="error" />
              </div>

              <div className="space-y-3 pt-2">
                <h3 className="ds-text-default ds-type-body-14 font-medium">Exit codes</h3>
                <div className="overflow-hidden ds-rounded-lg border ds-border-subtle ds-bg-surface">
                  <DataTable>
                    <thead>
                      <tr>
                        <DataHeader scope="col" numeric>
                          Code
                        </DataHeader>
                        <DataHeader scope="col">Meaning</DataHeader>
                        <DataHeader scope="col">Error codes</DataHeader>
                      </tr>
                    </thead>
                    <tbody>
                      {!hasExitZero && (
                        <DataRow>
                          <DataCell numeric emphasis="primary" className="align-top font-mono">
                            <span className={styles.exitZeroBadge}>0</span>
                          </DataCell>
                          <DataCell className="align-top">{EXIT_CODE_MEANING[0]}</DataCell>
                          <DataCell emphasis="muted" className="align-top">
                            —
                          </DataCell>
                        </DataRow>
                      )}
                      {REFERENCE.exit_codes.map((entry) => (
                        <DataRow key={entry.code}>
                          <DataCell numeric emphasis="primary" className="align-top font-mono">
                            <span className={styles.exitCodeBadge}>{entry.code}</span>
                          </DataCell>
                          <DataCell className="align-top">
                            {EXIT_CODE_MEANING[entry.code] ?? 'Command failed.'}
                          </DataCell>
                          <DataCell className="align-top">
                            <div className="flex flex-wrap gap-1">
                              {entry.errors.map((code) => (
                                <InlineCode key={code}>{code}</InlineCode>
                              ))}
                            </div>
                          </DataCell>
                        </DataRow>
                      ))}
                    </tbody>
                  </DataTable>
                </div>
              </div>
            </DocSection>

            <DocSection id="configuration" title="Credentials and environment">
              <p className="ds-text-default ds-type-body-14 leading-relaxed">
                <InlineCode>optima login</InlineCode> writes <InlineCode>credentials.json</InlineCode> (mode{' '}
                <InlineCode>0600</InlineCode> on Unix) in the first configured directory:{' '}
                <InlineCode>OPTIMA_CONFIG_DIR</InlineCode>, then <InlineCode>$XDG_CONFIG_HOME/optima</InlineCode> when
                absolute, then <InlineCode>~/.config/optima</InlineCode> (on Windows,{' '}
                <InlineCode>%APPDATA%\optima</InlineCode> is checked before <InlineCode>~/.config/optima</InlineCode>).
              </p>

              <div className="overflow-hidden ds-rounded-lg border ds-border-subtle ds-bg-surface">
                <DataTable>
                  <thead>
                    <tr>
                      <DataHeader scope="col">Variable</DataHeader>
                      <DataHeader scope="col">Behavior</DataHeader>
                    </tr>
                  </thead>
                  <tbody>
                    {ENV_VARS.map((item) => (
                      <DataRow key={item.name}>
                        <DataCell emphasis="primary" className="whitespace-nowrap align-top">
                          <InlineCode>{item.name}</InlineCode>
                        </DataCell>
                        <DataCell className="align-top">{item.description}</DataCell>
                      </DataRow>
                    ))}
                  </tbody>
                </DataTable>
              </div>
            </DocSection>

            <DocSection id="command-reference" title="Command reference">
              {REFERENCE.global_options.length > 0 && (
                <div className="space-y-2">
                  <h3 className="ds-text-default ds-type-body-14 font-medium">Global options</h3>
                  <div className="overflow-hidden ds-rounded-lg border ds-border-subtle ds-bg-surface">
                    <OptionsTable options={REFERENCE.global_options} />
                  </div>
                </div>
              )}

              <div className={cn('space-y-3 p-4', styles.filterPanel)}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="relative min-w-0 flex-1">
                    <SearchIcon
                      aria-hidden
                      className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ds-text-subtle"
                    />
                    <input
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Filter commands, flags, or arguments"
                      aria-label="Filter commands, flags, or arguments"
                      className="w-full ds-rounded-sm border ds-border-default ds-bg-canvas py-1.5 pl-8 pr-8 ds-text-default ds-type-ui-13 ds-outline-focus focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0"
                    />
                    {query.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setQuery('')}
                        aria-label="Clear filter"
                        className="absolute right-2 top-1/2 -translate-y-1/2 ds-rounded-xs p-0.5 ds-text-muted ds-outline-focus focus-visible:outline focus-visible:outline-2"
                      >
                        <XIcon aria-hidden className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <span className={cn('ds-type-caption-11 tabular-nums', styles.groupBadge)}>
                    {visibleCount === REFERENCE.commands.length
                      ? `${REFERENCE.commands.length} commands`
                      : `${visibleCount} of ${REFERENCE.commands.length} commands`}
                  </span>
                </div>

                <SegmentedControl
                  aria-label="Filter command group"
                  options={groupFilterOptions}
                  value={selectedGroup}
                  onValueChange={(value) => setSelectedGroup(value)}
                  size="sm"
                  wrap
                />
              </div>

              {filteredGroups.length === 0 ? (
                <div className="flex flex-wrap items-center justify-between gap-3 ds-rounded-lg border ds-border-subtle ds-bg-subtle px-4 py-6">
                  <p className="ds-text-muted ds-type-ui-13">No commands match “{query.trim()}”.</p>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setQuery('');
                      setSelectedGroup('all');
                    }}
                  >
                    Show all commands
                  </Button>
                </div>
              ) : (
                <div className="space-y-10">
                  {filteredGroups.map((group) => (
                    <div key={group.id} id={`group-${group.id}`} className="space-y-4 scroll-mt-16">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b ds-border-subtle pb-2">
                        <div className="space-y-0.5">
                          <h3 className={styles.groupHeading}>{group.title}</h3>
                          <p className="ds-text-muted ds-type-ui-13">{group.summary}</p>
                        </div>
                        <span className={cn('ds-type-caption-11 tabular-nums', styles.groupBadge)}>
                          {group.commands.length} {group.commands.length === 1 ? 'command' : 'commands'}
                        </span>
                      </div>
                      <div className="space-y-4">
                        {group.commands.map((command) => (
                          <CommandEntry key={command.name} command={command} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </DocSection>
          </div>
        </div>
      </div>
    </div>
  );
}

type SidebarNavProps = {
  groups: readonly CommandGroup[];
  onSelectReference: (targetId: string) => void;
};

function SidebarNav({ groups, onSelectReference }: SidebarNavProps) {
  return (
    <aside
      aria-label="CLI documentation navigation"
      className="hidden lg:sticky lg:top-[61px] lg:block lg:max-h-[calc(100dvh-61px)] lg:overflow-y-auto lg:pb-10"
    >
      <nav className="space-y-6 pr-3">
        <div className="space-y-1.5">
          <p className={cn('ds-type-overline-10', styles.eyebrow)}>Overview</p>
          <ul className="space-y-0.5">
            {OVERVIEW_LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  className={cn(
                    'ds-type-ui-13 ds-outline-focus focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
                    styles.sidebarLink
                  )}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4 border-t ds-border-subtle pt-4">
          <p className={cn('ds-type-overline-10', styles.eyebrow)}>Commands</p>
          {groups.map((group) => (
            <div key={group.id} className="space-y-1">
              <a
                href={`#group-${group.id}`}
                onClick={() => onSelectReference(`group-${group.id}`)}
                className={cn(
                  'block ds-type-label-12 ds-outline-focus focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
                  styles.mintLink
                )}
              >
                {group.title}
              </a>
              <ul className={cn('space-y-0.5 pl-2', styles.sidebarCmdList)}>
                {group.commands.map((command) => {
                  const subcommand = command.name.split(' ').length > 2;
                  const targetId = commandAnchorId(command.name);
                  return (
                    <li key={command.name}>
                      <a
                        href={`#${targetId}`}
                        onClick={() => onSelectReference(targetId)}
                        className={cn(
                          'truncate font-mono ds-type-caption-11 ds-outline-focus focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
                          styles.sidebarCmdLink,
                          subcommand && 'pl-3'
                        )}
                      >
                        {shortCommandName(command.name)}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>
    </aside>
  );
}

type DocSectionProps = PropsWithChildren<{
  id: string;
  title: string;
  divided?: boolean;
}>;

function DocSection({ id, title, divided = true, children }: DocSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={cn('space-y-4 scroll-mt-16', divided && styles.sectionRule)}
    >
      <h2 id={`${id}-heading`} className={styles.sectionHeading}>
        <span aria-hidden className={styles.sectionSquare} />
        <span>{title}</span>
      </h2>
      {children}
    </section>
  );
}

type MetaBadgeProps = {
  label: string;
  value: string;
  mono?: boolean;
};

function MetaBadge({ label, value, mono = false }: MetaBadgeProps) {
  return (
    <span className={cn('ds-type-caption-11', styles.metaPill)}>
      <span className={styles.metaLabel}>{label}</span>
      <span className={cn(styles.metaValue, mono && 'font-mono')}>{value}</span>
    </span>
  );
}

type TerminalBlockProps = {
  label: string;
  code: string;
  prompt?: boolean;
  primaryCopy?: boolean;
  accent?: 'success' | 'error';
};

function TerminalBlock({ label, code, prompt = false, primaryCopy = false, accent }: TerminalBlockProps) {
  const lines = code.split('\n');
  return (
    <div
      className={cn(
        styles.terminal,
        accent === 'success' && styles.terminalAccentSuccess,
        accent === 'error' && styles.terminalAccentError
      )}
    >
      <div className={styles.terminalHeader}>
        <div className="flex items-center gap-2">
          <span aria-hidden className={cn(styles.terminalDot, accent === 'error' && styles.terminalDotError)} />
          <span className={cn('ds-type-caption-11', styles.terminalLabel)}>{label}</span>
        </div>
        <CopyButton text={code} variant={primaryCopy ? 'primary' : 'tint'} fill size="sm" />
      </div>
      <pre className={cn('font-mono', styles.terminalBody)}>
        <code>
          {prompt
            ? lines.map((line, index) => (
                <span key={`${index}-${line}`} className="block">
                  <span aria-hidden className={styles.promptGlyph}>
                    ${' '}
                  </span>
                  <span>{line}</span>
                </span>
              ))
            : code}
        </code>
      </pre>
    </div>
  );
}

type InlineCodeProps = PropsWithChildren<{
  className?: string;
}>;

function InlineCode({ children, className }: InlineCodeProps) {
  return <code className={cn('font-mono ds-type-caption-11', styles.inlineCode, className)}>{children}</code>;
}

type CommandEntryProps = {
  command: CliCommand;
};

function CommandEntry({ command }: CommandEntryProps) {
  const anchorId = commandAnchorId(command.name);
  const usageText = command.usage.join('\n');
  const shortName = shortCommandName(command.name);
  const hasPrefix = command.name.startsWith('optima ');

  return (
    <article
      id={anchorId}
      aria-labelledby={`${anchorId}-heading`}
      className={cn('space-y-3.5 p-4 scroll-mt-16 sm:p-5', styles.commandCard)}
    >
      <div className="min-w-0 space-y-1">
        <h4 id={`${anchorId}-heading`} className="font-mono ds-type-body-14 font-semibold">
          <a
            href={`#${anchorId}`}
            className="ds-text-default underline-offset-2 hover:underline ds-outline-focus focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {hasPrefix && <span className={styles.commandPrefix}>optima </span>}
            <span>{shortName}</span>
          </a>
        </h4>
        {command.about != null && <p className="ds-text-muted ds-type-body-14">{ensurePeriod(command.about)}</p>}
      </div>

      {command.usage.length > 0 && (
        <div className={styles.usageBar}>
          <pre className="min-w-0 flex-1 overflow-x-auto font-mono ds-type-caption-11 leading-relaxed">
            <code>
              {command.usage.map((line, index) => (
                <span key={`${index}-${line}`} className="block">
                  <span aria-hidden className={styles.promptGlyph}>
                    ${' '}
                  </span>
                  <span>{line}</span>
                </span>
              ))}
            </code>
          </pre>
          <CopyButton
            text={usageText}
            label={`Copy usage for ${command.name}`}
            iconOnly
            variant="tint"
            fill
            size="sm"
          />
        </div>
      )}

      {command.arguments.length > 0 && (
        <div className="space-y-1.5">
          <p className={cn('ds-type-overline-10', styles.eyebrow)}>Arguments</p>
          <div className="overflow-hidden ds-rounded-md border ds-border-subtle">
            <DataTable>
              <thead>
                <tr>
                  <DataHeader scope="col">Argument</DataHeader>
                  <DataHeader scope="col">Description</DataHeader>
                </tr>
              </thead>
              <tbody>
                {command.arguments.map((arg) => {
                  const required = arg.name.startsWith('<');
                  return (
                    <DataRow key={arg.name}>
                      <DataCell emphasis="primary" className="whitespace-nowrap align-top">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <InlineCode>{arg.name}</InlineCode>
                          {required && <RequiredTag />}
                        </div>
                      </DataCell>
                      <DataCell className="align-top">
                        <div className="space-y-1.5">
                          {arg.help != null && <p className="ds-text-default">{ensurePeriod(arg.help)}</p>}
                          {arg.values.length > 0 && <AllowedValues values={arg.values} />}
                        </div>
                      </DataCell>
                    </DataRow>
                  );
                })}
              </tbody>
            </DataTable>
          </div>
        </div>
      )}

      {command.options.length > 0 && (
        <div className="space-y-1.5">
          <p className={cn('ds-type-overline-10', styles.eyebrow)}>Options</p>
          <div className="overflow-hidden ds-rounded-md border ds-border-subtle">
            <OptionsTable options={command.options} />
          </div>
        </div>
      )}

      {command.after_help != null && (
        <div className="space-y-1.5">
          <p className={cn('ds-type-overline-10', styles.eyebrow)}>Details</p>
          <pre className="overflow-x-auto ds-rounded-md border ds-border-subtle ds-bg-subtle px-3 py-2.5 font-mono ds-text-muted ds-type-caption-11 leading-relaxed">
            {command.after_help}
          </pre>
        </div>
      )}
    </article>
  );
}

type OptionsTableProps = {
  options: readonly CliOption[];
};

function OptionsTable({ options }: OptionsTableProps) {
  return (
    <DataTable>
      <thead>
        <tr>
          <DataHeader scope="col">Flag</DataHeader>
          <DataHeader scope="col">Description</DataHeader>
        </tr>
      </thead>
      <tbody>
        {options.map((option) => (
          <DataRow key={option.flag}>
            <DataCell emphasis="primary" className="whitespace-nowrap align-top">
              <div className="flex flex-wrap items-center gap-1.5">
                <InlineCode>{option.flag}</InlineCode>
                {option.required && <RequiredTag />}
              </div>
            </DataCell>
            <DataCell className="align-top">
              <div className="space-y-1.5">
                {option.help != null && <p className="ds-text-default">{ensurePeriod(option.help)}</p>}
                {(option.default != null || option.values.length > 0) && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 ds-type-caption-11">
                    {option.default != null && (
                      <span className="ds-text-muted">
                        Default: <InlineCode>{option.default}</InlineCode>
                      </span>
                    )}
                    {option.values.length > 0 && <AllowedValues values={option.values} />}
                  </div>
                )}
              </div>
            </DataCell>
          </DataRow>
        ))}
      </tbody>
    </DataTable>
  );
}

function RequiredTag() {
  return (
    <span className="ds-rounded-xs border ds-border-warning ds-bg-warning px-1.5 py-0.5 ds-text-warning ds-type-caption-11">
      Required
    </span>
  );
}

type AllowedValuesProps = {
  values: readonly string[];
};

function AllowedValues({ values }: AllowedValuesProps) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1 ds-text-muted ds-type-caption-11">
      <span>Values:</span>
      {values.map((value) => (
        <InlineCode key={value}>{value}</InlineCode>
      ))}
    </span>
  );
}

function groupCommands(commands: readonly CliCommand[]): CommandGroup[] {
  const buckets = new Map<GroupId, CliCommand[]>(GROUP_DEFINITIONS.map((group) => [group.id, []]));
  for (const command of commands) {
    const groupId = COMMAND_GROUP_BY_NAME[command.name] ?? 'other';
    buckets.get(groupId)?.push(command);
  }
  return GROUP_DEFINITIONS.map((group) => ({
    ...group,
    commands: buckets.get(group.id) ?? [],
  })).filter((group) => group.commands.length > 0);
}

function commandAnchorId(name: string): string {
  return `cmd-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

function shortCommandName(name: string): string {
  return name.startsWith('optima ') ? name.slice('optima '.length) : name;
}

function ensurePeriod(text: string): string {
  const trimmed = text.trim();
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

function matchesQuery(command: CliCommand, query: string): boolean {
  if (command.name.toLowerCase().includes(query)) return true;
  if (command.about?.toLowerCase().includes(query) === true) return true;
  if (command.after_help?.toLowerCase().includes(query) === true) return true;
  if (command.usage.some((line) => line.toLowerCase().includes(query))) return true;
  if (
    command.arguments.some(
      (arg) =>
        arg.name.toLowerCase().includes(query) ||
        arg.help?.toLowerCase().includes(query) === true ||
        arg.values.some((value) => value.toLowerCase().includes(query))
    )
  ) {
    return true;
  }
  return command.options.some(
    (option) =>
      option.flag.toLowerCase().includes(query) ||
      option.help?.toLowerCase().includes(query) === true ||
      option.values.some((value) => value.toLowerCase().includes(query))
  );
}

function fallbackAgentPrompt(): string {
  return [
    'Install the Optima CLI and its skill, then follow the skill.',
    `macOS and Linux: ${CLI_INSTALL.unix}`,
    `Windows (PowerShell): ${CLI_INSTALL.windows}`,
    'Skill: optima skill install',
  ].join('\n');
}
