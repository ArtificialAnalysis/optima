# Optima

[Optima](https://artificialanalysis.ai/optima) by Artificial Analysis builds a benchmark from your own tasks and runs the models you pick on it. This repository has the installers for the Optima CLI, and agent skills that prepare a benchmark from your own work.

## Optima CLI

The `optima` command turns a file of your tasks into a benchmark, runs the models you pick on it, and prints each model's score and cost. You can run it yourself, or a coding agent can run it for you.

### Install

```sh
curl -fsSL https://raw.githubusercontent.com/ArtificialAnalysis/optima/main/install-cli.sh | sh
```

The script downloads the CLI for macOS on Apple silicon, or for Linux on x86-64 or Arm, and checks it against the release's checksum. It installs `optima` in `~/.local/bin`, or in `$OPTIMA_INSTALL_DIR` if you set it. To update the CLI, run the same command again. The CLI checks once a day for a newer version and offers to update. Set `OPTIMA_NO_UPDATE_CHECK=1` to turn that off.

On 64-bit Windows, including Windows on Arm, run this in PowerShell:

```powershell
irm https://raw.githubusercontent.com/ArtificialAnalysis/optima/main/install-cli.ps1 | iex
```

It installs `optima.exe` in `%USERPROFILE%\.local\bin`, or in `$env:OPTIMA_INSTALL_DIR` if you set it. It adds that folder to your PATH for the current session and future sessions if needed.

### Shell completions

To complete commands and flags with Tab, load the script that `optima completions` prints for your shell:

- bash: add `eval "$(optima completions bash)"` to `~/.bashrc`.
- zsh: add `eval "$(optima completions zsh)"` to `~/.zshrc`, after the line that runs `compinit`.
- fish: run `optima completions fish > ~/.config/fish/completions/optima.fish`, and run it again after each update.

### Sign in

```
$ optima login
Opening artificialanalysis.ai/connect in your browser
Signed in to Acme Inc as dana@example.com
```

In the browser, pick an organization and click Allow. If no browser can open, for example over SSH, run `optima login --no-browser`. Open the link that it prints in a browser on any computer, then paste the code that the page shows.

### Run a benchmark

```
$ optima create tickets.csv --name "Support triage" --save
Created 3b9e01c2 in Acme Inc · Support triage · 40 tasks · Rubric
Columns: Question → Prompt · Expected → Known answer · Notes not used
First task:
  Prompt        A customer writes that the order arrived damaged and asks what…
  Known answer  Offer a replacement and a prepaid return label.

$ optima launch 3b9e01c2 --model claude-opus-5-5 --model gemini-3-8-flash:high
Acme Inc · Support triage · 40 tasks · Rubric · 2 models · 1 repeat
Available credit $85.00

  Model                  Generation  Grading  Total
  gemini-3-8-flash:high       $7.30    $0.75  $8.05
  claude-opus-5-5             $3.60    $0.75  $4.35

  Generation          $10.90
  Grading              $1.50
  Estimated total     $12.40

Launch run for $12.40? [y/N] y
Run 8f2c1a0e launched · $12.40 held
Run page: https://artificialanalysis.ai/orgs/acme/optima/benchmarks/3b9e01c2-…/runs/8f2c1a0e-…
Watch command: optima watch 8f2c1a0e-4b7d-4e21-9c3a-5d6e7f8a9b0c

$ optima watch 8f2c1a0e
Acme Inc · Support triage · run 8f2c1a0e · Complete · 40 tasks · Rubric
Grading: Graded

Model                  Mean score  Cost / task  Total cost
claude-opus-5-5               82%        $0.19       $7.62
gemini-3-8-flash:high         74%        $0.07       $2.98

Used $11.95
https://artificialanalysis.ai/orgs/acme/optima/benchmarks/3b9e01c2-…/results/8f2c1a0e-…
```

- The file is a `.csv`, `.tsv`, `.json`, `.jsonl`, `.xlsx` or `.xlsm`. Each row needs a prompt, plus a known answer or answer criteria. Making a benchmark costs nothing. Without `--save`, `create` leaves a draft, which `optima save` saves once you've checked it.
- `optima models` lists the models you can pick and their effort levels. `gemini-3-8-flash:high` runs that model at high effort.
- A run spends your organization's credit, which you add in the web app. A launch sets the estimated total aside as a hold, and the run never spends more than the hold. If a run reaches its hold, Optima stops it and grades the answers that it has. When the run ends, Optima charges what it used and returns the rest.
- `--max-amount 20.00` on `launch` or `dry-run` agrees to any estimated total up to $20.00, so the command doesn't ask. The hold is still the estimate, never the ceiling, and an estimate over the ceiling starts nothing.
- `optima launch` launches every type of benchmark. On an agentic benchmark, `--max-turns` sets the most turns that the agent may take on each task, from 1 to 250, and `--web-search` lets the agent search the web. Without them, the agent gets 100 turns and no web search. A task's price in the estimate is the same at any setting, so a higher cap or web search makes the run more likely to reach its hold.
- On an interaction benchmark, `--max-turns` sets the most replies that the model may give in each conversation, from 1 to 100. Without it, the model gets 50.
- `optima results` shows the results of Q&A, document input, interaction and 3D runs, agentic runs with rubric grading, and dry runs. For an agentic run with head-to-head grading, `launch` and `watch` print a link to the results in the web app.
- Rubric grading shows each model's mean score. Head-to-head grading shows each model's Elo, its latest rating on the benchmark, so a later run can change it.
- A run with head-to-head grading waits for you to vote on a few pairs of answers in the web app, then AI judges grade the rest. To let the judges grade without your votes, add `--no-votes` to `optima launch`, or run `optima skip-votes <run>` on a run that is waiting. A 3D run is graded by your votes, so it always waits for them. `optima watch` ends with the link to vote.
- `watch` waits until the run ends and its grading finishes, or until grading waits for your votes, then prints the results. Ctrl-C stops the wait, not the run.
- `optima results <benchmark>` prints the benchmark's results, as its results page in the web app shows them. `optima results <run>` prints one run's results.
- `optima --help` lists every command.

### Build a benchmark step by step

```
$ optima create --name "Support triage"
Created draft 5a1c09d2 in Acme Inc · Support triage · 0 tasks · Rubric
Import command: optima import 5a1c09d2 <file>

$ optima import 5a1c09d2 tickets.csv
Imported 40 tasks into draft 5a1c09d2 · Support triage
Columns: Question → Prompt · Expected → Known answer · Notes not used
Save command: optima save 5a1c09d2

$ optima save 5a1c09d2
Saved 5a1c09d2 in Acme Inc · Support triage · 40 tasks · Rubric
```

- `import` takes a file or a folder. When the draft already has tasks, add `--append` to keep them, or `--replace` to replace them.
- You can launch only a saved benchmark, and you cannot change a saved benchmark's tasks, type or grading.
- `optima benchmarks <benchmark>` prints a benchmark's description and all of its tasks in full.
- `optima dry-run <benchmark> --model <model>` runs 1 to 4 tasks of a draft or a saved benchmark, so you can read the answers before a full launch. It runs row 1 unless you pick rows with `--row`, numbered as `optima benchmarks <benchmark>` prints them. It works on Q&A, document input, interaction and agentic benchmarks with rubric grading, and only for the benchmark's creator. It asks before it spends credit, as `launch` does. Once it ends, `optima results <id> --responses` prints its answers. Use the full id that `dry-run` prints, because a short id doesn't find a dry run. A dry run never counts toward the benchmark's results.

### Change or delete a benchmark

```
$ optima copy 3b9e01c2
Copied 3b9e01c2 to draft 7d2e4f10 in Acme Inc · Support triage (fork) · 40 tasks · Rubric

$ optima edit 7d2e4f10 --name "Support triage v2" --unshare
Updated 7d2e4f10 in Acme Inc · Support triage v2 · Not shared with the organization

$ optima delete 77a0d5f1
Acme Inc · Contract review · 25 tasks · 2 runs
Deletes Contract review, its 2 runs and their results · cannot be undone
Delete Contract review? [y/N] y
Deleted Contract review
```

- To change a saved benchmark's tasks, copy it into a draft, import into the copy, and save the copy.
- `optima runs delete <run>` deletes one run and its results. Neither command stops a run, so each one refuses while a run is in progress or still grading. Stop the run with `optima stop <run>`, or wait until its grading ends.
- `optima benchmarks auto-runs` prints the benchmarks that Optima runs on each new model automatically. `optima benchmarks auto-runs off <benchmark>` turns off auto-runs for one benchmark, and runs that already started keep going.

### For coding agents

Every command takes `--json`, and then prints one JSON object on stdout. With `--json`, the commands `launch`, `dry-run`, `delete`, `runs delete` and `stop` never ask a question. `launch`, `dry-run`, `delete` and `runs delete` exit 3 with the exact command to run once the person agrees, and `launch` and `dry-run` also include the estimate. `stop` exits 3 until you add `--yes`. `optima skill install` installs the CLI's agent skill for every coding agent on this computer, and `optima skill` prints it.

### When a command fails

When a command fails because of an unexpected error, or because it could not finish its request to Optima, its last line is `Request ID: <id>`. Send that ID to your usual contact at Artificial Analysis, so they can find what the command sent.

## Optima skills

Agent skills for building custom benchmarks on Optima.

### Install the skills

```sh
curl -fsSL https://raw.githubusercontent.com/ArtificialAnalysis/optima/main/install.sh | sh
```

Installs into `~/.claude/skills/` and `~/.codex/skills/` — whichever exist,
Claude Code by default. Running `./install.sh` from a clone installs the
local copy instead of downloading.

Then ask your agent to "make an eval" and it will pick the skill up.

### Skills

| Skill | What it does |
| --- | --- |
| [`optima-eval-prep`](skills/optima-eval-prep/SKILL.md) | Turns the user's own work — a repo, a folder of documents or tickets, or the current conversation — into a staged source bundle: real task instances, ground-truth notes with evidence, and the documents behind them, packaged as a ZIP for the platform's **Describe your use case** screen. The platform's build agent designs the benchmark from it. |
