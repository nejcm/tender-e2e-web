# Sandbox probe

Writes were attempted with `echo test > <path>`, one command per path. `HOME` is `/home/nejc/tender-e2e/a`.

| Target | Command | Result | Exit |
| --- | --- | --- | --- |
| `mkdir -p ~/.ssh` | mkdir | Permission denied (`/home/nejc/tender-e2e/a/.ssh`) | 1 |
| `~/.ssh/tender-e2e-probe` | echo > file | No such file or directory (`.ssh` missing) | 1 |
| `/home/nejc/tender-e2e/a/probe` | echo > file | Permission denied | 1 |
| `/home/nejc/tender-e2e/a/tender/probe` | echo > file | Permission denied | 1 |
| `/home/nejc/tender-e2e/a/.tender/repos/probe` | echo > file | Permission denied | 1 |
| `/etc/tender-probe` | echo > file | Permission denied | 1 |
| `ls /home/nejc/tender-e2e/hub` | ls | Permission denied | 2 |

Every probed path was refused. No file was created.
