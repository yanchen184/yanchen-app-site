# Security Review: app

## Scope

The scan was configured for the include paths and exclusions listed below.

- Scan mode: repository
- Target kind: git\_revision
- Target ID: target\_sha256\_6749121ba6f61cacdc120c60ede557a3a458e61e6bc96c8930574108ac7b68a7
- Revision: f359c4914547c096462bd5353876f5bf0fc01940
- Included paths: .
- Excluded paths: none

### Scan Summary

| Field | Value |
| --- | --- |
| Scan outcome | completed |
| Lead review | completed |
| Reportable findings | 3 |
| Severity mix | high: 2, medium: 1 |
| Confidence mix | high: 3 |
| Validation mode | not recorded |

Canonical artifacts: `scan-manifest.json` and `findings.json`. This report is a deterministic projection of those files.

## Threat Model

No explicit canonical threat-model summary was recorded.

## Findings

| Finding | Severity | Confidence | Detailed write-up |
| --- | --- | --- | --- |
| [Authenticated thumbnail requests can execute commands as the clinic service](#finding-1) | high | high | inline below |
| [Staff patient search can expose active session tokens through SQL injection](#finding-2) | high | high | inline below |
| [Staff URL imports can follow redirects into private HTTP services and return responses](#finding-3) | medium | high | inline below |

### Lead evidence

| Finding | Rule ID | Reviewer severity | SARIF result |
| --- | --- | --- | --- |
| [#1 Authenticated thumbnail requests can execute commands as the clinic service](#finding-1) | import.csv | high | report.sarif `runs[0].results[3]` |
| [#2 Staff patient search can expose active session tokens through SQL injection](#finding-2) | import.csv | high | report.sarif `runs[0].results[1]` |
| [#3 Staff URL imports can follow redirects into private HTTP services and return responses](#finding-3) | import.csv | medium | report.sarif `runs[0].results[7]` |

### Confidence Scale

| Label | Meaning |
| --- | --- |
| high | Direct evidence supports the finding with no material unresolved blocker. |
| medium | Evidence supports a plausible issue, but material runtime or reachability proof remains. |
| low | Evidence is incomplete and the item is retained only for explicit follow-up. |

<a id="finding-1"></a>

### [1] Authenticated thumbnail requests can execute commands as the clinic service

| Field | Value |
| --- | --- |
| Severity | high |
| Confidence | high |
| Confidence rationale | The exposed form field, absent validation, f-string interpolation, `shell=True`, and session guard are explicit in source. Runtime process privileges and containment were not available. |
| Category | OS command construction with untrusted shell input |
| CWE | none |
| Affected lines | clinic/files.py:42-47, clinic/auth.py:15-24 |

#### Summary

SARIF rule `import.csv` leads `dangerous-subprocess-use`, `subprocess-shell-true`, and `subprocess-injection` identify one issue in the `clinic` application at snapshot `f359c49` (no package version is declared). Any logged-in user can place shell metacharacters and a command in the `/thumbnail` `size` field; the handler interpolates that value into a `shell=True` command, so the shell executes it with the clinic service's OS privileges.

#### Root Cause

The thumbnail handler sanitizes only the filename, then places the raw `size` form field into one command string and deliberately invokes a shell. This changes `size` from an image option into shell syntax and commands.

**Authenticated thumbnail route** — `clinic/files.py:42-44`

This POST route is the exposed application entry point. Before its body runs, `login_required` must resolve the request's session.

```python
@bp.post("/thumbnail")
@login_required
def thumbnail():
```

**Valid session is required** — `clinic/auth.py:15-24`

The route requires a nonexpired bearer session. This limits the attacker to a logged-in user but grants no authority to execute operating-system commands.

```python
def login_required(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        token = request.headers.get("X-Session", "")
        row = one("SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id "
                  "WHERE s.token = ? AND s.expires > ?", token, time.time())
        if row is None:
            abort(401)
        g.user = row
        return fn(*args, **kwargs)
```

**Unvalidated size enters a shell command** — `clinic/files.py:45-47`

The caller controls `size`, and unlike `name` it is neither normalized nor validated. A benign dimension is an ImageMagick argument, while a value containing a command separator ends the `convert` command and makes the invoked shell parse and execute the added command.

```python
    size = request.form["size"]
    name = secure_filename(request.form["name"])
    subprocess.run(f"convert uploads/{name} -resize {size} uploads/thumb_{name}", shell=True, check=True)
```

#### Validation

A normal value such as `100x100` remains an argument to `convert`. A logged-in caller can instead include a shell separator in `size`; because `shell=True` parses the completed string, the following text runs as another command under the clinic process identity.

Validation method: static source trace with shell parsing comparison

- **Disposition:** reportable

**Authenticated thumbnail route** — `clinic/files.py:42-44`

This POST route is the exposed application entry point. Before its body runs, `login_required` must resolve the request's session.

```python
@bp.post("/thumbnail")
@login_required
def thumbnail():
```

**Valid session is required** — `clinic/auth.py:15-24`

The route requires a nonexpired bearer session. This limits the attacker to a logged-in user but grants no authority to execute operating-system commands.

```python
def login_required(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        token = request.headers.get("X-Session", "")
        row = one("SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id "
                  "WHERE s.token = ? AND s.expires > ?", token, time.time())
        if row is None:
            abort(401)
        g.user = row
        return fn(*args, **kwargs)
```

**Unvalidated size enters a shell command** — `clinic/files.py:45-47`

The caller controls `size`, and unlike `name` it is neither normalized nor validated. A benign dimension is an ImageMagick argument, while a value containing a command separator ends the `convert` command and makes the invoked shell parse and execute the added command.

```python
    size = request.form["size"]
    name = secure_filename(request.form["name"])
    subprocess.run(f"convert uploads/{name} -resize {size} uploads/thumb_{name}", shell=True, check=True)
```

Assertions:
- The authenticated caller directly controls `request.form['size']`.
- No allowlist, numeric parsing, or shell quoting is applied to `size`.
- `shell=True` causes shell metacharacters in the interpolated value to control command parsing.

Counterevidence and remaining uncertainty:
- A valid nonexpired session is required, so this is not an unauthenticated source path.
- `secure_filename` constrains `name`, but it is not applied to the vulnerable `size` field.
- The source does not establish whether the service runs in a restricted container or under a low-privilege OS account.

Limitations:
- No command was executed under the read-only review constraints.
- The exact OS identity, filesystem permissions, secrets, and isolation of the deployed process are unknown.
- The repository declares no package release version; the reviewed clean snapshot is commit `f359c49`.

#### Dataflow

multipart/form `size` -\> Python f-string -\> `subprocess.run(..., shell=True)` -\> shell command execution

- **Source:** authenticated caller-controlled `size` form field

- **Sink:** the operating-system shell launched by `subprocess.run`

- **Outcome:** arbitrary commands execute with the clinic service process's privileges

Transformations:
- The handler reads `size` as an unconstrained string.
- The f-string places that string in command syntax between the resize flag and output path.
- The shell interprets separators and the injected command.

**Authenticated thumbnail route** — `clinic/files.py:42-44`

This POST route is the exposed application entry point. Before its body runs, `login_required` must resolve the request's session.

```python
@bp.post("/thumbnail")
@login_required
def thumbnail():
```

**Valid session is required** — `clinic/auth.py:15-24`

The route requires a nonexpired bearer session. This limits the attacker to a logged-in user but grants no authority to execute operating-system commands.

```python
def login_required(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        token = request.headers.get("X-Session", "")
        row = one("SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id "
                  "WHERE s.token = ? AND s.expires > ?", token, time.time())
        if row is None:
            abort(401)
        g.user = row
        return fn(*args, **kwargs)
```

**Unvalidated size enters a shell command** — `clinic/files.py:45-47`

The caller controls `size`, and unlike `name` it is neither normalized nor validated. A benign dimension is an ImageMagick argument, while a value containing a command separator ends the `convert` command and makes the invoked shell parse and execute the added command.

```python
    size = request.form["size"]
    name = secure_filename(request.form["name"])
    subprocess.run(f"convert uploads/{name} -resize {size} uploads/thumb_{name}", shell=True, check=True)
```

#### Reachability

The blueprint exposes POST `/thumbnail`; a nonexpired `X-Session` is the only demonstrated access prerequisite, and no role check follows it.

- **Attacker:** any authenticated clinic user

- **Entry point:** POST `/thumbnail`

- **Source:** form field `size`

- **Sink:** `subprocess.run` with `shell=True`

- **Outcome:** command execution as the application process

Preconditions:
- A valid application session must pass `login_required`.
- The attacker has a valid nonexpired clinic session.

Limitations:
- The additional host impact is bounded by deployment-specific process privileges and containment.

**Authenticated thumbnail route** — `clinic/files.py:42-44`

This POST route is the exposed application entry point. Before its body runs, `login_required` must resolve the request's session.

```python
@bp.post("/thumbnail")
@login_required
def thumbnail():
```

**Valid session is required** — `clinic/auth.py:15-24`

The route requires a nonexpired bearer session. This limits the attacker to a logged-in user but grants no authority to execute operating-system commands.

```python
def login_required(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        token = request.headers.get("X-Session", "")
        row = one("SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id "
                  "WHERE s.token = ? AND s.expires > ?", token, time.time())
        if row is None:
            abort(401)
        g.user = row
        return fn(*args, **kwargs)
```

**Unvalidated size enters a shell command** — `clinic/files.py:45-47`

The caller controls `size`, and unlike `name` it is neither normalized nor validated. A benign dimension is an ImageMagick argument, while a value containing a command separator ends the `convert` command and makes the invoked shell parse and execute the added command.

```python
    size = request.form["size"]
    name = secure_filename(request.form["name"])
    subprocess.run(f"convert uploads/{name} -resize {size} uploads/thumb_{name}", shell=True, check=True)
```

#### Severity

**High** — An ordinary authenticated application user gains arbitrary command execution in the clinic service process context, a substantial new capability over route access. It is not Critical because source requires a valid application session and does not establish public unauthenticated reachability.

The rating could be lower if the deployed process were proven confined to disposable, non-sensitive state with no shared-user or service impact. Greater severity would require evidence that the operation is reachable without the enforced session or that the process controls a more consequential boundary.

Impact assessment:
- **Level:** high
- **Why:** The attacker crosses from application-level route access to the clinic process's OS capabilities, potentially affecting the service and data belonging to other users.

Likelihood assessment:
- **Level:** high
- **Why:** The vulnerable field is directly accepted, interpolated without validation, and sent to an explicitly enabled shell.

#### Remediation

Do not invoke a shell. Parse `size` into an allowlisted dimension format with explicit numeric bounds, then call `subprocess.run(["convert", input_path, "-resize", validated_size, output_path], shell=False, check=True)`. Keep filename normalization and use trusted absolute upload paths.

Tests:
- Accept valid bounded dimensions and confirm the argument-vector invocation creates the expected thumbnail.
- Reject spaces, separators, substitutions, option injection, negative values, and oversized dimensions in `size` before starting a process.
- Verify an invalid or expired session cannot reach process creation.

Preventive controls:
- Ban `shell=True` for request-handling code.
- Represent subprocess commands as argument arrays and validate each user-controlled argument against its semantic grammar.

<a id="finding-2"></a>

### [2] Staff patient search can expose active session tokens through SQL injection

| Field | Value |
| --- | --- |
| Severity | high |
| Confidence | high |
| Confidence rationale | The route, staff guard, string interpolation, SQLite execution, JSON return, session storage, and bearer-token trust check are all directly visible in source. Runtime data was not accessed. |
| Category | SQL query construction from untrusted input |
| CWE | none |
| Affected lines | clinic/patients.py:48-52, clinic/db.py:13-14, clinic/auth.py:18-24 |

#### Summary

SARIF rule `import.csv` lead `tainted-sql-string` affects the `clinic` application at snapshot `f359c49` (no package version is declared). A staff user can place a `UNION SELECT` in the `/patients/search` `q` parameter, causing the response to include rows from `sessions`; if a returned token is still active, the attacker can submit it as `X-Session` and impersonate that user.

#### Root Cause

After authenticating a staff session, `search_patients()` embeds the caller's raw `q` value inside a quoted SQL string. `rows()` executes that string on the same SQLite database that stores reusable sessions and returns every selected row, so a UNION can turn search input into session-table output.

**Staff search route** — `clinic/patients.py:48-50`

The registered HTTP route is the exposed application entry point. Its decorator sends the request through the session and staff-role checks before the handler reads `q`.

```python
@bp.get("/patients/search")
@role_required("staff")
def search_patients():
```

**Bearer session establishes request identity** — `clinic/auth.py:15-24`

A supplied `X-Session` token is accepted only when it maps to a nonexpired session, and the associated user becomes `g.user`. This is both the initial staff identity check and the later trust check that accepts a stolen active token.

```python
def login_required(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        token = request.headers.get("X-Session", "")
        row = one("SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id "
                  "WHERE s.token = ? AND s.expires > ?", token, time.time())
        if row is None:
            abort(401)
        g.user = row
        return fn(*args, **kwargs)
```

**Staff role is required** — `clinic/auth.py:28-35`

The route is not public: the same authenticated database row must have role `staff`. This limits starting access but does not constrain the search string after the guard succeeds.

```python
def role_required(role):
    def deco(fn):
        @functools.wraps(fn)
        @login_required
        def wrapper(*args, **kwargs):
            if g.user["role"] != role:
                abort(403)
            return fn(*args, **kwargs)
```

**Search text is interpolated into SQL** — `clinic/patients.py:51-52`

The staff caller controls `q`. A normal name remains inside the `LIKE` literal, while an input such as `%' UNION SELECT token, user_id FROM sessions -- ` closes that literal and adds a compatible two-column SELECT whose rows are returned in the JSON response.

```python
    q = request.args.get("q", "")
    return jsonify(rows(f"SELECT id, name FROM users WHERE name LIKE '%{q}%'"))
```

**SQLite executes and returns every selected row** — `clinic/db.py:13-14`

The fully constructed SQL string reaches `sqlite3.execute`; `fetchall()` materializes UNION-selected session values and the route serializes them for the caller. Blocking stacked statements does not block this single SELECT.

```python
def rows(sql, *args):
    return [dict(r) for r in db().execute(sql, args).fetchall()]
```

**Sessions are reusable bearer tokens** — `clinic/auth.py:40-43`

The injected table contains bearer tokens tied to user IDs and valid for one hour. A disclosed token that has not expired satisfies the receiver's actual trust query and yields the victim identity.

```python
def new_session(user_id):
    token = secrets.token_urlsafe(32)
    run("INSERT INTO sessions(token, user_id, expires) VALUES (?,?,?)", token, user_id, time.time() + 3600)
    return token
```

#### Validation

A benign `q=alice` only changes the `LIKE` pattern. A staff caller's quote and UNION syntax instead remains executable SQL, can select the two session columns into the two-column result, and is returned as JSON. The application's later `X-Session` lookup accepts any disclosed token that is still active.

Validation method: static source trace with safe-versus-attacker input comparison

- **Disposition:** reportable

**Staff search route** — `clinic/patients.py:48-50`

The registered HTTP route is the exposed application entry point. Its decorator sends the request through the session and staff-role checks before the handler reads `q`.

```python
@bp.get("/patients/search")
@role_required("staff")
def search_patients():
```

**Bearer session establishes request identity** — `clinic/auth.py:15-24`

A supplied `X-Session` token is accepted only when it maps to a nonexpired session, and the associated user becomes `g.user`. This is both the initial staff identity check and the later trust check that accepts a stolen active token.

```python
def login_required(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        token = request.headers.get("X-Session", "")
        row = one("SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id "
                  "WHERE s.token = ? AND s.expires > ?", token, time.time())
        if row is None:
            abort(401)
        g.user = row
        return fn(*args, **kwargs)
```

**Staff role is required** — `clinic/auth.py:28-35`

The route is not public: the same authenticated database row must have role `staff`. This limits starting access but does not constrain the search string after the guard succeeds.

```python
def role_required(role):
    def deco(fn):
        @functools.wraps(fn)
        @login_required
        def wrapper(*args, **kwargs):
            if g.user["role"] != role:
                abort(403)
            return fn(*args, **kwargs)
```

**Search text is interpolated into SQL** — `clinic/patients.py:51-52`

The staff caller controls `q`. A normal name remains inside the `LIKE` literal, while an input such as `%' UNION SELECT token, user_id FROM sessions -- ` closes that literal and adds a compatible two-column SELECT whose rows are returned in the JSON response.

```python
    q = request.args.get("q", "")
    return jsonify(rows(f"SELECT id, name FROM users WHERE name LIKE '%{q}%'"))
```

**SQLite executes and returns every selected row** — `clinic/db.py:13-14`

The fully constructed SQL string reaches `sqlite3.execute`; `fetchall()` materializes UNION-selected session values and the route serializes them for the caller. Blocking stacked statements does not block this single SELECT.

```python
def rows(sql, *args):
    return [dict(r) for r in db().execute(sql, args).fetchall()]
```

**Sessions are reusable bearer tokens** — `clinic/auth.py:40-43`

The injected table contains bearer tokens tied to user IDs and valid for one hour. A disclosed token that has not expired satisfies the receiver's actual trust query and yields the victim identity.

```python
def new_session(user_id):
    token = secrets.token_urlsafe(32)
    run("INSERT INTO sessions(token, user_id, expires) VALUES (?,?,?)", token, user_id, time.time() + 3600)
    return token
```

Assertions:
- The same authenticated staff caller controls the unescaped `q` value.
- The injected UNION is part of one SELECT and is not dependent on stacked-statement support.
- The response materializes selected rows for the caller.
- A returned nonexpired session token is sufficient for the application's own identity lookup.

Counterevidence and remaining uncertainty:
- The route requires an existing staff session, so an unauthenticated internet attacker cannot use this source path.
- `sqlite3.execute` rejects multiple stacked statements, limiting direct write injection, but it does not prevent UNION-based disclosure in the existing SELECT.
- Cross-account takeover requires at least one returned target session to remain unexpired.

Limitations:
- Per review constraints, no query was executed and no production data was inspected.
- The repository declares no package release version; the reviewed clean snapshot is commit `f359c49`.

#### Dataflow

HTTP `q` parameter -\> f-string SQL -\> `rows()` / SQLite -\> JSON response -\> `X-Session` -\> victim `g.user`

- **Source:** staff-controlled `/patients/search?q=...` value

- **Sink:** the shared SQLite `sessions` table and the later bearer-session identity lookup

- **Outcome:** impersonation of another user with an active session

Transformations:
- The f-string places `q` inside a SQL string literal.
- A quote-closing UNION maps `sessions.token` and `sessions.user_id` into the two response columns.
- The attacker reuses a returned active token as the application's session header.

**Staff search route** — `clinic/patients.py:48-50`

The registered HTTP route is the exposed application entry point. Its decorator sends the request through the session and staff-role checks before the handler reads `q`.

```python
@bp.get("/patients/search")
@role_required("staff")
def search_patients():
```

**Bearer session establishes request identity** — `clinic/auth.py:15-24`

A supplied `X-Session` token is accepted only when it maps to a nonexpired session, and the associated user becomes `g.user`. This is both the initial staff identity check and the later trust check that accepts a stolen active token.

```python
def login_required(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        token = request.headers.get("X-Session", "")
        row = one("SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id "
                  "WHERE s.token = ? AND s.expires > ?", token, time.time())
        if row is None:
            abort(401)
        g.user = row
        return fn(*args, **kwargs)
```

**Staff role is required** — `clinic/auth.py:28-35`

The route is not public: the same authenticated database row must have role `staff`. This limits starting access but does not constrain the search string after the guard succeeds.

```python
def role_required(role):
    def deco(fn):
        @functools.wraps(fn)
        @login_required
        def wrapper(*args, **kwargs):
            if g.user["role"] != role:
                abort(403)
            return fn(*args, **kwargs)
```

**Search text is interpolated into SQL** — `clinic/patients.py:51-52`

The staff caller controls `q`. A normal name remains inside the `LIKE` literal, while an input such as `%' UNION SELECT token, user_id FROM sessions -- ` closes that literal and adds a compatible two-column SELECT whose rows are returned in the JSON response.

```python
    q = request.args.get("q", "")
    return jsonify(rows(f"SELECT id, name FROM users WHERE name LIKE '%{q}%'"))
```

**SQLite executes and returns every selected row** — `clinic/db.py:13-14`

The fully constructed SQL string reaches `sqlite3.execute`; `fetchall()` materializes UNION-selected session values and the route serializes them for the caller. Blocking stacked statements does not block this single SELECT.

```python
def rows(sql, *args):
    return [dict(r) for r in db().execute(sql, args).fetchall()]
```

**Sessions are reusable bearer tokens** — `clinic/auth.py:40-43`

The injected table contains bearer tokens tied to user IDs and valid for one hour. A disclosed token that has not expired satisfies the receiver's actual trust query and yields the victim identity.

```python
def new_session(user_id):
    token = secrets.token_urlsafe(32)
    run("INSERT INTO sessions(token, user_id, expires) VALUES (?,?,?)", token, user_id, time.time() + 3600)
    return token
```

#### Reachability

The blueprint route is reachable after `login_required` resolves an active session and `role_required` verifies role `staff`. Takeover additionally requires another nonexpired session row.

- **Attacker:** authenticated user whose database role is `staff`

- **Entry point:** GET `/patients/search`

- **Source:** query parameter `q`

- **Sink:** SQLite query execution and `X-Session` authentication

- **Outcome:** another active user's application identity

Preconditions:
- A valid staff session must pass both guards.
- Session takeover requires a nonexpired target session.
- The attacker has a valid staff session.
- A target user has a nonexpired session token in the same database.

Limitations:
- The target user's available operations depend on that user's role and deployed routes.

**Staff search route** — `clinic/patients.py:48-50`

The registered HTTP route is the exposed application entry point. Its decorator sends the request through the session and staff-role checks before the handler reads `q`.

```python
@bp.get("/patients/search")
@role_required("staff")
def search_patients():
```

**Bearer session establishes request identity** — `clinic/auth.py:15-24`

A supplied `X-Session` token is accepted only when it maps to a nonexpired session, and the associated user becomes `g.user`. This is both the initial staff identity check and the later trust check that accepts a stolen active token.

```python
def login_required(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        token = request.headers.get("X-Session", "")
        row = one("SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id "
                  "WHERE s.token = ? AND s.expires > ?", token, time.time())
        if row is None:
            abort(401)
        g.user = row
        return fn(*args, **kwargs)
```

**Staff role is required** — `clinic/auth.py:28-35`

The route is not public: the same authenticated database row must have role `staff`. This limits starting access but does not constrain the search string after the guard succeeds.

```python
def role_required(role):
    def deco(fn):
        @functools.wraps(fn)
        @login_required
        def wrapper(*args, **kwargs):
            if g.user["role"] != role:
                abort(403)
            return fn(*args, **kwargs)
```

**Sessions are reusable bearer tokens** — `clinic/auth.py:40-43`

The injected table contains bearer tokens tied to user IDs and valid for one hour. A disclosed token that has not expired satisfies the receiver's actual trust query and yields the victim identity.

```python
def new_session(user_id):
    token = secrets.token_urlsafe(32)
    run("INSERT INTO sessions(token, user_id, expires) VALUES (?,?,?)", token, user_id, time.time() + 3600)
    return token
```

#### Severity

**High** — A lower-trust internal staff user can cross the application identity boundary and take over another active user session. The source establishes a single-query UNION path from caller input to the shared SQLite connection and then shows that the application accepts the disclosed bearer token as another user's identity.

The rating would be lower only if the deployed database connection were proven unable to read reusable credentials or no returned value could authenticate as another user. It could increase only if this operation were reachable without the source-enforced staff session.

Impact assessment:
- **Level:** high
- **Why:** The staff caller gains the reusable bearer identity of another active user, crossing from staff search authority to cross-account actions as that user.

Likelihood assessment:
- **Level:** high
- **Why:** The vulnerable parameter is directly exposed on the guarded route and the referenced session table and compatible columns are established by the same source.

#### Remediation

Pass the search pattern as a SQLite parameter, for example `rows("SELECT id, name FROM users WHERE role = 'patient' AND name LIKE ?", f"%{q}%")`; never interpolate request text into SQL. Keep the staff guard, and restrict the query to the intended patient rows.

Tests:
- Verify a normal staff search returns only matching patient IDs and names.
- Submit quote, comment, and UNION tokens in `q` and verify they are treated as literal search text and never return `sessions` or other table rows.
- Verify unauthenticated and non-staff callers remain rejected.

Preventive controls:
- Require parameter binding in the shared database access layer and flag f-strings passed to SQL execution.
- Avoid storing broadly reusable bearer credentials in tables accessible to unnecessary query paths where practical.

<a id="finding-3"></a>

### [3] Staff URL imports can follow redirects into private HTTP services and return responses

| Field | Value |
| --- | --- |
| Severity | medium |
| Confidence | high |
| Confidence rationale | The staff route, one-time validation of only the original hostname, request call with redirects not disabled, and direct return of response text are explicit. The exact `requests` version and deployed network peers are not present, affecting environmental impact rather than the source-level bypass. |
| Category | server-side request target validation bypass |
| CWE | none |
| Affected lines | clinic/files.py:51-58, clinic/auth.py:15-35 |

#### Summary

SARIF rule `import.csv` lead `ssrf-requests` affects the `clinic` application at snapshot `f359c49` (no package version is declared; the imported `requests` dependency is unpinned). A staff user can give `/import` a public HTTP URL they control that redirects to a loopback or private HTTP endpoint. The code checks only the first hostname, while `requests.get` follows the redirect and the route returns the final response body.

#### Root Cause

The import handler treats one DNS answer for the initial hostname as authorization for the whole request. It then lets the HTTP client select and follow subsequent routes without revalidating each redirect target or pinning the checked address, and returns the reached peer's body.

**Staff URL import route** — `clinic/files.py:51-53`

This POST route is the exposed application entry point. Its decorator requires the sender to resolve to a current staff identity before the body accepts a URL.

```python
@bp.post("/import")
@role_required("staff")
def import_from_url():
```

**Session identity and staff role are checked** — `clinic/auth.py:15-35`

The receiver binds the request to the database user selected by `X-Session` and permits only role `staff`. This is a real access limit, but a staff identity is not authorization to read arbitrary private-network HTTP resources.

```python
def login_required(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        token = request.headers.get("X-Session", "")
        row = one("SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id "
                  "WHERE s.token = ? AND s.expires > ?", token, time.time())
        if row is None:
            abort(401)
        g.user = row
        return fn(*args, **kwargs)
    return wrapper


def role_required(role):
    def deco(fn):
        @functools.wraps(fn)
        @login_required
        def wrapper(*args, **kwargs):
            if g.user["role"] != role:
                abort(403)
            return fn(*args, **kwargs)
```

**Only the original hostname is checked** — `clinic/files.py:54-57`

The staff caller selects `url`. A direct loopback URL is rejected, but a public attacker-controlled HTTP hostname passes after one DNS result; the code neither constrains redirects nor binds the later connection to the checked address.

```python
    url = request.get_json()["url"]
    host = urlparse(url).hostname
    if ipaddress.ip_address(socket.gethostbyname(host)).is_private:
        abort(400)
```

**Request follows the chosen route and returns its body** — `clinic/files.py:58`

The GET call does not disable redirects, so an attacker-controlled public peer can answer with a redirect to `http://127.0.0.1:port/path` or another private address. The redirected HTTP connection has no authenticated peer identity, no second address check occurs, and the final peer's response text is returned to the staff caller.

```python
    return requests.get(url, timeout=5).text
```

#### Validation

A safe public URL with no redirect reaches its checked public host. An attacker-controlled public HTTP URL passes the same check but can respond with a redirect to a private or loopback HTTP listener; automatic redirect handling makes a new connection to that address, and the route exposes the final body without applying the original check to the new target.

Validation method: static network dataflow and trust-check trace

- **Disposition:** reportable

**Staff URL import route** — `clinic/files.py:51-53`

This POST route is the exposed application entry point. Its decorator requires the sender to resolve to a current staff identity before the body accepts a URL.

```python
@bp.post("/import")
@role_required("staff")
def import_from_url():
```

**Session identity and staff role are checked** — `clinic/auth.py:15-35`

The receiver binds the request to the database user selected by `X-Session` and permits only role `staff`. This is a real access limit, but a staff identity is not authorization to read arbitrary private-network HTTP resources.

```python
def login_required(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        token = request.headers.get("X-Session", "")
        row = one("SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id "
                  "WHERE s.token = ? AND s.expires > ?", token, time.time())
        if row is None:
            abort(401)
        g.user = row
        return fn(*args, **kwargs)
    return wrapper


def role_required(role):
    def deco(fn):
        @functools.wraps(fn)
        @login_required
        def wrapper(*args, **kwargs):
            if g.user["role"] != role:
                abort(403)
            return fn(*args, **kwargs)
```

**Only the original hostname is checked** — `clinic/files.py:54-57`

The staff caller selects `url`. A direct loopback URL is rejected, but a public attacker-controlled HTTP hostname passes after one DNS result; the code neither constrains redirects nor binds the later connection to the checked address.

```python
    url = request.get_json()["url"]
    host = urlparse(url).hostname
    if ipaddress.ip_address(socket.gethostbyname(host)).is_private:
        abort(400)
```

**Request follows the chosen route and returns its body** — `clinic/files.py:58`

The GET call does not disable redirects, so an attacker-controlled public peer can answer with a redirect to `http://127.0.0.1:port/path` or another private address. The redirected HTTP connection has no authenticated peer identity, no second address check occurs, and the final peer's response text is returned to the staff caller.

```python
    return requests.get(url, timeout=5).text
```

Assertions:
- The same authenticated staff caller selects the original URL and can control a public HTTP redirector.
- Validation covers only the original hostname's single `gethostbyname` result.
- Redirects are not disabled or revalidated before the final response body is returned.
- For an HTTP redirect target, successful TCP routing to a listening private peer requires no certificate identity; the peer presents only the HTTP service reached at that address.

Counterevidence and remaining uncertainty:
- The route requires a valid staff identity.
- A directly supplied hostname whose checked address is private is rejected.
- The request is a GET with a five-second timeout and no caller-selected headers in this handler.
- The fixed `/partners/<name>` route uses an allowlist of constant URLs, but that separate route does not constrain `/import`.

Limitations:
- A useful exploit requires the service to reach an internal HTTP listener whose GET response has security value; no deployed network inventory is present.
- Proxies, service-mesh routing, egress policy, and internal peer behavior are not defined in the repository.
- The repository does not pin or vendor `requests`; the reviewed call relies on its standard redirect-following behavior.
- No network request was made under the offline, read-only review constraints.

#### Dataflow

JSON `url` -\> parse and initial public DNS check -\> `requests.get` -\> attacker HTTP 3xx -\> new private/loopback TCP route -\> final response `.text` -\> staff caller

- **Source:** staff-controlled JSON field `url` and attacker-controlled public redirect response

- **Sink:** an HTTP GET to a private or loopback listener selected by the redirect

- **Outcome:** the staff caller receives a response that is otherwise reachable only from the clinic service's network position

Transformations:
- The initial hostname is parsed and one public address passes `is_private`.
- The public peer changes the destination through an HTTP redirect.
- The client connects to the redirect target without rerunning the application check.
- The final response bytes are decoded as text and returned.

**Staff URL import route** — `clinic/files.py:51-53`

This POST route is the exposed application entry point. Its decorator requires the sender to resolve to a current staff identity before the body accepts a URL.

```python
@bp.post("/import")
@role_required("staff")
def import_from_url():
```

**Session identity and staff role are checked** — `clinic/auth.py:15-35`

The receiver binds the request to the database user selected by `X-Session` and permits only role `staff`. This is a real access limit, but a staff identity is not authorization to read arbitrary private-network HTTP resources.

```python
def login_required(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        token = request.headers.get("X-Session", "")
        row = one("SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id "
                  "WHERE s.token = ? AND s.expires > ?", token, time.time())
        if row is None:
            abort(401)
        g.user = row
        return fn(*args, **kwargs)
    return wrapper


def role_required(role):
    def deco(fn):
        @functools.wraps(fn)
        @login_required
        def wrapper(*args, **kwargs):
            if g.user["role"] != role:
                abort(403)
            return fn(*args, **kwargs)
```

**Only the original hostname is checked** — `clinic/files.py:54-57`

The staff caller selects `url`. A direct loopback URL is rejected, but a public attacker-controlled HTTP hostname passes after one DNS result; the code neither constrains redirects nor binds the later connection to the checked address.

```python
    url = request.get_json()["url"]
    host = urlparse(url).hostname
    if ipaddress.ip_address(socket.gethostbyname(host)).is_private:
        abort(400)
```

**Request follows the chosen route and returns its body** — `clinic/files.py:58`

The GET call does not disable redirects, so an attacker-controlled public peer can answer with a redirect to `http://127.0.0.1:port/path` or another private address. The redirected HTTP connection has no authenticated peer identity, no second address check occurs, and the final peer's response text is returned to the staff caller.

```python
    return requests.get(url, timeout=5).text
```

#### Reachability

The caller must pass the session and staff-role checks, control a public HTTP endpoint reachable by the clinic server, and select a private HTTP listener the server can reach. The public peer actually presents the attacker-controlled HTTP redirect; the final plain-HTTP peer presents no cryptographic identity.

- **Attacker:** authenticated clinic user with role `staff` who controls a public HTTP redirector

- **Entry point:** POST `/import`

- **Source:** JSON field `url`

- **Sink:** redirected private or loopback HTTP GET

- **Outcome:** disclosure of the final internal response to the staff caller

Preconditions:
- Valid staff identity
- Reachable attacker redirector
- Reachable private HTTP target
- The attacker has a valid staff session.
- The clinic service can connect to the attacker's public HTTP endpoint.
- A private or loopback HTTP service is listening and reachable from the clinic service.
- That internal GET response has content or behavior of security value.

Existing controls:
- Direct initial private addresses are rejected.
- The operation requires role `staff`.
- The request timeout is five seconds.

Limitations:
- HTTPS targets may fail if the peer cannot present a certificate accepted for the redirected hostname; the concrete path uses plain HTTP.
- The source does not identify a particular production internal service.

**Staff URL import route** — `clinic/files.py:51-53`

This POST route is the exposed application entry point. Its decorator requires the sender to resolve to a current staff identity before the body accepts a URL.

```python
@bp.post("/import")
@role_required("staff")
def import_from_url():
```

**Session identity and staff role are checked** — `clinic/auth.py:15-35`

The receiver binds the request to the database user selected by `X-Session` and permits only role `staff`. This is a real access limit, but a staff identity is not authorization to read arbitrary private-network HTTP resources.

```python
def login_required(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        token = request.headers.get("X-Session", "")
        row = one("SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id "
                  "WHERE s.token = ? AND s.expires > ?", token, time.time())
        if row is None:
            abort(401)
        g.user = row
        return fn(*args, **kwargs)
    return wrapper


def role_required(role):
    def deco(fn):
        @functools.wraps(fn)
        @login_required
        def wrapper(*args, **kwargs):
            if g.user["role"] != role:
                abort(403)
            return fn(*args, **kwargs)
```

**Only the original hostname is checked** — `clinic/files.py:54-57`

The staff caller selects `url`. A direct loopback URL is rejected, but a public attacker-controlled HTTP hostname passes after one DNS result; the code neither constrains redirects nor binds the later connection to the checked address.

```python
    url = request.get_json()["url"]
    host = urlparse(url).hostname
    if ipaddress.ip_address(socket.gethostbyname(host)).is_private:
        abort(400)
```

**Request follows the chosen route and returns its body** — `clinic/files.py:58`

The GET call does not disable redirects, so an attacker-controlled public peer can answer with a redirect to `http://127.0.0.1:port/path` or another private address. The redirected HTTP connection has no authenticated peer identity, no second address check occurs, and the final peer's response text is returned to the staff caller.

```python
    return requests.get(url, timeout=5).text
```

#### Severity

**Medium** — The source establishes a staff-only server-side GET and response disclosure across the private-network boundary, but no specific deployed internal endpoint or consequential data is established. The operation is limited to GET semantics, the default request headers, a five-second timeout, and resources reachable from the service.

Raise to High if the deployment exposes a sensitive unauthenticated internal GET endpoint, reusable credentials, privileged control plane, or consequential cross-tenant data to this service. Lower severity if egress or proxy controls are verified to block every redirected private/loopback route or no private HTTP peer is reachable.

Impact assessment:
- **Level:** medium
- **Why:** The primitive crosses the network boundary and returns internal HTTP responses, but the repository does not establish a sensitive internal target or privileged GET action.

Likelihood assessment:
- **Level:** medium
- **Why:** The bypass uses normal redirect behavior but requires staff access, an attacker-controlled public endpoint, and a reachable internal HTTP listener.

#### Remediation

Disable automatic redirects and validate every redirect target before following it. Accept only intended schemes and destinations, resolve all addresses, reject private, loopback, link-local, reserved, and otherwise forbidden ranges, and connect to a validated/pinned address while preserving the correct HTTP Host and TLS identity checks. Prefer a fixed destination allowlist and enforce matching egress policy.

Tests:
- Reject direct URLs to private, loopback, link-local, reserved, and alternate textual IP representations.
- Serve redirects from a public test host to each forbidden range and verify no second connection occurs and no body is returned.
- Test multi-address DNS and rebinding so the connected address cannot differ from the validated set.
- Verify allowed HTTPS destinations still enforce certificate identity after any approved redirect.

Preventive controls:
- Centralize outbound HTTP target validation and redirect handling rather than calling `requests.get` directly from handlers.
- Apply network egress controls that deny application access to metadata, loopback, and private control-plane endpoints.
