(() => {
const R = String.raw;

add(".NET","Platform",".NET Framework vs .NET Core vs .NET 5+?",
".NET Framework is mainly Windows. .NET Core added cross-platform support. From .NET 5 the platform is unified as .NET (Windows, Linux, macOS).",
"Framework = Windows. .NET = everywhere",
R`<PropertyGroup>
  <TargetFramework>net8.0</TargetFramework>
  <Nullable>enable</Nullable>
</PropertyGroup>`,
[["Can every app move to Linux unchanged?","Only if its dependencies and platform-specific APIs support Linux."]]);

add(".NET","Platform","How does C# code execute? What are IL, CLR and JIT?",
"The compiler produces IL and metadata in a DLL/EXE. The CLR runs it and the JIT converts IL to machine code.",
"C# → IL → JIT → machine code",
R`dotnet build            // C# to IL (assembly)
dotnet MyApp.dll        // runtime loads, JIT compiles, runs`,
[["What does the runtime provide?","Memory management, garbage collection, type safety and exception handling."]]);

add(".NET","Assemblies","What is a DLL / class library?",
"Dynamic Link Library: a compiled assembly with reusable IL and metadata that other projects can use.",
"Write once, reference many",
R`dotnet new classlib -n MES.Lot
dotnet build MES.Lot
dotnet add MyApp reference MES.Lot`,
[["DLL vs EXE?","An EXE has an application entry point. A DLL is loaded by another application."]]);

add(".NET","Assemblies","Explain static vs dynamic loading and plugin architecture.",
"Static: referenced at build time. Dynamic: loaded at runtime via reflection or AssemblyLoadContext. A plugin architecture uses dynamic modules that follow a common interface.",
"Contract → implement → load → create → execute",
R`public interface IMesPlugin { string Name { get; } void Execute(string lotId); }

var asm = AssemblyLoadContext.Default
    .LoadFromAssemblyPath(Path.GetFullPath("MES.Lot.dll"));
var type = asm.GetTypes().First(t =>
    typeof(IMesPlugin).IsAssignableFrom(t) && !t.IsInterface && !t.IsAbstract);
var plugin = (IMesPlugin)Activator.CreateInstance(type)!;
plugin.Execute("LOT1001");`,
[["Two plugins need different versions of a dependency?","Use separate custom AssemblyLoadContexts with AssemblyDependencyResolver, keeping the contract assembly shared."],["What is reflection?","Inspecting types and members at runtime."]]);

add(".NET","Architecture","Layered vs Modular architecture?",
"Layered separates by technical responsibility (Presentation, Business, Data). Modular separates by business feature. They can be combined.",
"Layers = horizontal. Modules = vertical",
R`LotController  ->  LotService  ->  LotRepository  ->  Database
(Presentation)     (Business)      (Data access)`,
[["Why layers?","Separation of concerns, testing, reuse and lower coupling."]]);

add(".NET","DI","What is Dependency Injection? Explain lifetimes.",
"Dependencies are supplied from outside. Transient: new each resolve. Scoped: one per scope (usually request). Singleton: one per container.",
"Every time / every request / once",
R`builder.Services.AddTransient<IEmailBuilder, EmailBuilder>();
builder.Services.AddScoped<ILotRepository, LotRepository>();
builder.Services.AddSingleton<ICacheService, CacheService>();`,
[["Can a singleton depend on a scoped service?","Not directly. It captures the scoped instance. Create a scope with IServiceScopeFactory."],["Lifetime of DbContext?","Scoped by default with AddDbContext."]]);

add(".NET","Web API","What is middleware? What is the correct order?",
"Components in the request pipeline that process requests and responses. Order matters; authentication comes before authorization.",
"Error → HTTPS → Routing → CORS → AuthN → AuthZ → Endpoints",
R`app.UseExceptionHandler("/error");
app.UseHttpsRedirection();
app.UseRouting();
app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();`,
[["Use vs Run vs Map?","Use can call the next component, Run ends the pipeline, Map branches by path."],["Write a custom middleware.","A class with a RequestDelegate in the constructor and InvokeAsync(HttpContext) that awaits _next(context)."]]);

add(".NET","Data access","EF Core vs Dapper vs ADO.NET?",
"EF Core: full ORM for CRUD and relationships. Dapper: lightweight mapper for your own SQL, good for reports. ADO.NET: lowest level control.",
"EF = productivity, Dapper = SQL speed, ADO = control",
R`var lot  = await context.Lots.FirstOrDefaultAsync(l => l.Id == id);      // EF Core
var rows = await con.QueryAsync<Lot>(
    "SELECT * FROM lot WHERE status = @status", new { status });          // Dapper`,
[["What is an ORM?","Object Relational Mapping: maps tables to objects."],["Is Dapper always faster?","No. Query design, indexes, network and tracking matter."]]);

add(".NET","Data access","What is the Repository pattern?",
"It separates data access from business logic, giving loose coupling and testability.",
"All queries in one place behind an interface",
R`public interface ILotRepository
{
    Task<Lot?> GetByIdAsync(int id);
    Task AddAsync(Lot lot);
}
public class LotRepository : ILotRepository
{
    private readonly AppDbContext _db;
    public LotRepository(AppDbContext db) => _db = db;
    public Task<Lot?> GetByIdAsync(int id) => _db.Lots.FirstOrDefaultAsync(x => x.Id == id);
    public async Task AddAsync(Lot lot) { _db.Lots.Add(lot); await _db.SaveChangesAsync(); }
}`,
[["Do we always need it with EF Core?","No. DbContext already behaves like a unit of work. Add it when it gives real value."]]);

add(".NET","EF Core","Is DbContext thread-safe? What is AsNoTracking?",
"DbContext is not thread-safe. AsNoTracking disables change tracking and suits read-only queries.",
"One context per unit of work",
R`var lots = await context.Lots.AsNoTracking().ToListAsync();`,
[["What is connection pooling?","Reusing physical connections. Dispose returns the connection to the pool."],["Is SaveChanges transactional?","Yes, for providers that support transactions."]]);

add(".NET","EF Core","What is the N+1 query problem?",
"One query for parents plus N queries for children. Fix with projection, join or eager loading.",
"Loop with a query inside = N+1",
R`var orders = await context.Orders
    .Include(o => o.Items)          // eager load
    .ToListAsync();

var dto = await context.Orders
    .Select(o => new { o.Id, ItemCount = o.Items.Count })
    .ToListAsync();`,
[["Eager vs lazy loading?","Eager loads related data in the query. Lazy loads on first access."]]);

add(".NET","Security","How do you prevent SQL injection?",
"Use parameterized queries, never concatenate user input into SQL, and validate input.",
"Input is data, never code",
R`// Bad: "SELECT * FROM users WHERE email = '" + email + "'"
using var cmd = new SqlCommand("SELECT * FROM Users WHERE Email = @Email", con);
cmd.Parameters.Add("@Email", SqlDbType.NVarChar, 256).Value = email;`,
[["Are stored procedures automatically safe?","No, if they build dynamic SQL by concatenation."]]);

add("SQL","Transactions","Explain ACID.",
"Atomicity: all or nothing. Consistency: valid data. Isolation: concurrent transactions don't interfere. Durability: committed data survives crashes.",
"Lot update + history insert",
R`ALTER TABLE lot ADD CONSTRAINT chk_quantity CHECK (quantity >= 0);`,
[["Can committed data be rolled back?","Not with the original transaction. You need a compensating change or restore."]]);

add("SQL","Transactions","How do you write a transaction with error handling?",
"Begin, run statements, commit on success, roll back on error.",
"BEGIN → TRY → COMMIT / CATCH → ROLLBACK",
R`-- SQL Server
BEGIN TRY
    BEGIN TRANSACTION;
    UPDATE lot SET current_step = 2 WHERE lot_id = 'LOT1001';
    INSERT INTO lot_history(lot_id, action) VALUES ('LOT1001', 'MOVE');
    COMMIT;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK;
    THROW;
END CATCH;

-- MySQL (inside a stored procedure)
DECLARE EXIT HANDLER FOR SQLEXCEPTION
BEGIN ROLLBACK; RESIGNAL; END;
START TRANSACTION;
UPDATE lot SET current_step = 2 WHERE lot_id = 'LOT1001';
INSERT INTO lot_history(lot_id, action) VALUES ('LOT1001', 'MOVE');
COMMIT;`,
[["What is a savepoint?","A point for partial rollback. MySQL/Oracle: SAVEPOINT x; ROLLBACK TO x. SQL Server: SAVE TRANSACTION x; ROLLBACK TRANSACTION x."],["TransactionScope default isolation?","Serializable."]]);

add("SQL","Transactions","What are the isolation levels?",
"Read Uncommitted (dirty reads), Read Committed (committed only), Repeatable Read (read rows stay the same), Serializable (as if serial), Snapshot (row versions, SQL Server).",
"Dirty → Non-repeatable → Phantom",
R`SET TRANSACTION ISOLATION LEVEL READ COMMITTED;`,
[["Defaults?","MySQL InnoDB: Repeatable Read. SQL Server: Read Committed."],["Phantom read?","Re-running a range query returns new rows."]]);

add("SQL","Transactions","Optimistic vs Pessimistic concurrency?",
"Optimistic checks a version at update time. Pessimistic locks the row before working on it.",
"Version check vs lock first",
R`-- Optimistic
UPDATE lot SET quantity = 80, version = version + 1
WHERE lot_id = 'LOT1001' AND version = 5;   -- 0 rows = conflict

-- Pessimistic (MySQL / Oracle)
START TRANSACTION;
SELECT quantity FROM lot WHERE lot_id = 'LOT1001' FOR UPDATE;
UPDATE lot SET quantity = 80 WHERE lot_id = 'LOT1001';
COMMIT;`,
[["EF Core exception on conflict?","DbUpdateConcurrencyException."],["SQL Server equivalents?","rowversion column for optimistic, UPDLOCK hint for pessimistic."]]);

add("SQL","Design","What is normalization? 1NF, 2NF, 3NF?",
"Organizing tables to reduce duplication. 1NF: atomic values. 2NF: no partial dependency on a composite key. 3NF: no transitive dependency.",
"The key, the whole key, nothing but the key",
R`-- Before: orders(order_id, customer_id, customer_city)
CREATE TABLE customer(customer_id INT PRIMARY KEY, city VARCHAR(50));
CREATE TABLE orders(order_id INT PRIMARY KEY, customer_id INT,
  FOREIGN KEY (customer_id) REFERENCES customer(customer_id));`,
[["When to denormalize?","For read-heavy reports where joins are too costly."]]);

add("SQL","Indexing","What is an index? Clustered, non-clustered, composite, covering?",
"A structure for faster lookup. Clustered holds the row data (InnoDB primary key). Secondary is separate. Composite has several columns. Covering has all columns a query needs.",
"Composite follows the leftmost prefix",
R`CREATE INDEX ix_lot_product_qty ON lot(product_id, quantity);
EXPLAIN SELECT product_id, quantity FROM lot WHERE product_id = 10;`,
[["Downside of indexes?","Extra storage and slower inserts, updates and deletes."],["Will (a,b) help WHERE b = 1?","Generally not for an efficient seek."]]);

add("SQL","Performance","How do you tune a slow query?",
"Measure, read the execution plan, add or fix indexes, avoid SELECT *, keep predicates index-friendly, reduce rows early, then re-measure.",
"Measure → EXPLAIN → Index → Rewrite → Verify",
R`-- Slow: function on the column
SELECT id FROM orders WHERE YEAR(created_at) = 2026;
-- Better: range
SELECT id FROM orders
WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01';`,
[["What do you check in MySQL EXPLAIN?","type, key, rows and Extra."],["Why is LIKE '%abc' slow?","A leading wildcard prevents a normal index seek."]]);

add("SQL","Queries","Explain the types of joins.",
"INNER: matches only. LEFT/RIGHT: all from one side. FULL: all from both. CROSS: every combination. SELF: table joined to itself.",
"CROSS 10 × 5 = 50",
R`SELECT c.name, o.id
FROM customer c
LEFT JOIN orders o ON o.customer_id = c.customer_id
WHERE o.id IS NULL;      -- customers with no orders`,
[["Does MySQL support FULL OUTER JOIN?","No. Combine LEFT and RIGHT joins with UNION."],["WHERE vs ON in a LEFT JOIN?","A right-table filter in WHERE can turn it into an inner join."]]);

add("SQL","Queries","WHERE vs HAVING?",
"WHERE filters rows before grouping. HAVING filters groups after aggregation.",
"Rows then groups",
R`SELECT product_id, SUM(quantity) AS total
FROM lot
WHERE status = 'Created'
GROUP BY product_id
HAVING SUM(quantity) > 100;`,
[["Logical execution order?","FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT."]]);

add("SQL","Queries","ROW_NUMBER vs RANK vs DENSE_RANK?",
"ROW_NUMBER is unique. RANK leaves gaps after ties. DENSE_RANK has no gaps. PARTITION BY restarts per group without merging rows.",
"100,100,90 → 1,2,3 | 1,1,3 | 1,1,2",
R`SELECT lot_id, product_id, quantity,
  ROW_NUMBER() OVER (PARTITION BY product_id ORDER BY quantity DESC, lot_id) AS row_num,
  RANK()       OVER (PARTITION BY product_id ORDER BY quantity DESC) AS rnk,
  DENSE_RANK() OVER (PARTITION BY product_id ORDER BY quantity DESC) AS dense_rnk
FROM lot;`,
[["Find the 2nd highest quantity.","Use DENSE_RANK() in a CTE and filter rank = 2."],["Delete duplicates?","ROW_NUMBER() partitioned by the duplicate columns, then delete rows with number > 1."]]);

add("SQL","Queries","What are LAG, LEAD and running totals?",
"LAG reads the previous row, LEAD the next row. SUM OVER gives a running total.",
"LAG back, LEAD ahead",
R`SELECT lot_id, quantity,
  LAG(quantity)  OVER (ORDER BY lot_id) AS previous_qty,
  LEAD(quantity) OVER (ORDER BY lot_id) AS next_qty,
  SUM(quantity)  OVER (ORDER BY lot_id
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total
FROM lot;`,
[["First row LAG value?","NULL, unless a default is given."]]);

add("SQL","Queries","Subquery vs correlated subquery vs CTE? What is EXISTS?",
"A correlated subquery depends on the outer row. A CTE is a named result for one statement. EXISTS checks that at least one match exists.",
"Correlated = refers outside",
R`SELECT l.lot_id, l.quantity FROM lot l
WHERE l.quantity > (SELECT AVG(b.quantity) FROM lot b WHERE b.product_id = l.product_id);

WITH ranked AS (
  SELECT lot_id, quantity, DENSE_RANK() OVER (ORDER BY quantity DESC) r FROM lot
)
SELECT * FROM ranked WHERE r = 2;`,
[["EXISTS vs IN?","NOT IN behaves unexpectedly with NULLs; NOT EXISTS is safer."]]);

add("SQL","Objects","Stored procedure vs function vs view?",
"A procedure runs logic and can manage transactions. A function returns a value usable in queries. A view is a virtual table from a stored query.",
"Procedure = do, Function = return, View = look",
R`DELIMITER //
CREATE PROCEDURE get_lot(IN p_id VARCHAR(20))
BEGIN
  SELECT * FROM lot WHERE lot_id = p_id;
END //
DELIMITER ;
CALL get_lot('LOT1001');

CREATE VIEW active_lot AS SELECT * FROM lot WHERE status = 'InProcess';`,
[["Does a normal view store data?","No."]]);

add("SQL","Basics","DDL, DML, DQL, DCL, TCL? DELETE vs TRUNCATE vs DROP?",
"DDL: CREATE/ALTER/DROP/TRUNCATE. DML: INSERT/UPDATE/DELETE. DQL: SELECT. DCL: GRANT/REVOKE. TCL: COMMIT/ROLLBACK/SAVEPOINT. DELETE removes chosen rows, TRUNCATE all rows, DROP the table.",
"Rows / all rows / table",
R`DELETE FROM lot WHERE status = 'Scrapped';
TRUNCATE TABLE lot_temp;
DROP TABLE lot_temp;`,
[["Can TRUNCATE be rolled back?","MySQL: no, it auto-commits. SQL Server: yes, inside a transaction."]]);

// Resume-based: answer frames; replace [brackets] with real facts
add("Resume","Intro","Tell me about yourself.",
"I am a Software Developer with 4 years of experience in C# and .NET Core. At Resulticks I build backend modules with MySQL for campaign management and customer data. Before that, at Claysys, I worked on ASP.NET MVC, SQL Server, Umbraco and SharePoint. My strengths are business logic, database work and production debugging.",
"Present → Past → Strength → Why this role",
"",
[["Why are you looking for a change?","Answer positively: growth, ownership and the kind of backend work in this role. Avoid complaints."],["Describe your current project.","[Product] → [your module] → [request flow] → [your contribution] → [result]."]]);

add("Resume","Performance","How did you reduce login time from ~3 sec to 600 ms?",
"Use your real steps: how you measured, which part was slow, what you changed, how you verified. Say only what you actually did.",
"Problem → Measure → Cause → Fix → Proof",
R`var sw = Stopwatch.StartNew();
await ValidateUserAsync(request);
logger.LogInformation("Validate took {Ms} ms", sw.ElapsedMilliseconds);`,
[["What was the biggest bottleneck?","[Your actual cause: query, missing index, sequential calls, repeated DB hits...]"],["How did you measure before and after?","[Logs / timings / environment and load used]"],["Did the change affect security?","[Explain what stayed intact: password hashing, MFA, session checks]"]]);

add("Resume","Security","How did you implement Google Authenticator MFA?",
"Standard TOTP flow: generate a secret per user, show it as a QR code, verify the first code, store the secret encrypted, then check a code at login. Match this with your implementation.",
"Secret → QR → Verify → Enforce",
R`// Example with the Otp.NET package
var key  = KeyGeneration.GenerateRandomKey(20);
var totp = new Totp(key);
bool ok  = totp.VerifyTotp(userCode, out long step,
              VerificationWindow.RfcSpecifiedNetworkDelay);`,
[["How often does the code change?","Every 30 seconds by default."],["How to stop code reuse?","Save the last accepted time step and reject it again."],["User loses the phone?","Backup codes or a verified reset process."]]);

add("Resume","Security","What is secure session management? Which VAPT fixes did you do?",
"Secure cookies (HttpOnly, Secure, SameSite), new session after login, idle timeout and server-side logout. For VAPT, describe only the findings you fixed.",
"Finding → Risk → Fix → Retest",
R`builder.Services.AddSession(o =>
{
    o.IdleTimeout = TimeSpan.FromMinutes(20);
    o.Cookie.HttpOnly = true;
    o.Cookie.SecurePolicy = CookieSecurePolicy.Always;
    o.Cookie.SameSite = SameSiteMode.Strict;
});`,
[["What are XSS and CSRF?","XSS injects script into pages: encode output. CSRF forges requests from a logged-in browser: antiforgery tokens and SameSite."],["Name one VAPT finding you fixed.","[Finding, risk, your fix, retest result]"]]);

add("Resume","Production","How do you handle a production issue?",
"Understand impact, check logs, reproduce, find root cause, fix, test, deploy, monitor and note prevention.",
"Impact → Logs → Reproduce → Root cause → Fix → Monitor",
R`logger.LogError(ex, "Campaign {CampaignId} failed for tenant {TenantId}",
    campaignId, tenantId);`,
[["Tell one real incident.","[Situation → your action → result → prevention]"],["What should never be logged?","Passwords, OTPs, tokens and sensitive personal data."]]);

add("Resume","Projects","Explain the Umbraco Recycle Bin feature you built.",
"Explain the need (recovering deleted files), your design, the flow of delete, restore and permanent delete, and one challenge.",
"Need → Design → Flow → Challenge",
R`-- Generic soft delete idea (describe your own design)
UPDATE files SET is_deleted = 1, deleted_at = NOW() WHERE id = 5;
UPDATE files SET is_deleted = 0, deleted_at = NULL WHERE id = 5;   -- restore`,
[["Soft delete vs hard delete?","Soft delete marks the record and allows recovery. Hard delete removes it."],["Biggest challenge?","[Your actual challenge and how you solved it]"]]);
})();
