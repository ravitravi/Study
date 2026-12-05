window.QB = [];
// add(category, topic, question, answer, recall, code, [[followUpQuestion, answer]])
window.add = (c, t, q, a, r, code, f) => QB.push({ c, t, q, a, r, code, f });
const R = String.raw;

add("C#","OOP","What are the four pillars of OOP?",
"Encapsulation protects data, Inheritance reuses code, Polymorphism gives different behaviour through one contract, Abstraction shows what to do and hides how.",
"A PIE: Abstraction, Polymorphism, Inheritance, Encapsulation",
R`public abstract class Equipment            // Abstraction
{
    public string Status { get; private set; } = "Idle";  // Encapsulation
    public virtual void Start() => Status = "Running";
}
public class CNC : Equipment               // Inheritance
{
    public override void Start()           // Polymorphism
    { base.Start(); Console.WriteLine("CNC starting"); }
}`,
[["Abstraction vs Encapsulation?","Abstraction hides implementation (abstract class, interface). Encapsulation hides and protects data (private fields, properties)."]]);

add("C#","OOP","What is Encapsulation?",
"Wrapping data and methods together and restricting direct access to data. Access is controlled through public methods or properties.",
"Private data → public controlled door",
R`public class Lot
{
    public string Status { get; private set; } = "Created";
    public void Start()
    {
        if (Status != "Created") throw new InvalidOperationException("Invalid state");
        Status = "InProcess";
    }
}`,
[["Why private set?","Outside code can read the value, but only the class can change it, so business rules are always applied."],["Field vs property?","A field stores data. A property exposes it through get/set accessors where you can add control."]]);

add("C#","OOP","What is Inheritance? Name its types.",
"A child class acquires the members of a parent class. Types: Single, Multilevel, Hierarchical, Multiple (only through interfaces in C#) and Hybrid (a combination).",
"One→One, chain, One→Many, Many→One, mix",
R`class Equipment { }
class Machine : Equipment { }        // single
class CNC : Machine { }              // multilevel
class Conveyor : Equipment { }       // hierarchical
interface IStart { }  interface IStop { }
class Robot : Equipment, IStart, IStop { }  // multiple via interfaces`,
[["Does C# support multiple class inheritance?","No. A class can inherit one class and implement many interfaces."],["Can a child access private members?","Not directly. Use protected or public members."],["Are constructors inherited?","No. The child calls a parent constructor using base(...)."],["Can an abstract class be inherited? A sealed class?","Abstract: yes. Sealed: no."]]);

add("C#","OOP","What is Polymorphism?",
"One method name or contract behaves differently depending on the situation. Compile-time = overloading. Runtime = overriding.",
"Static = Overloading, Dynamic = Overriding",
R`class Equipment { public virtual void Start() => Console.WriteLine("Equipment starting"); }
class CNC : Equipment { public override void Start() => Console.WriteLine("CNC starting"); }
class Conveyor : Equipment { public override void Start() => Console.WriteLine("Conveyor starting"); }

Equipment m1 = new CNC();       m1.Start();  // CNC starting
Equipment m2 = new Conveyor();  m2.Start();  // Conveyor starting`,
[["Which decides the method: reference or object?","For virtual/override, the actual object at runtime."],["What do virtual and override mean?","virtual allows overriding. override supplies the child implementation."]]);

add("C#","OOP","Method overloading vs overriding?",
"Overloading: same name, different parameters, resolved by the compiler, no inheritance needed. Overriding: same signature in a child class, resolved at runtime, needs a virtual, abstract or override parent member.",
"Load = more parameter lists. Ride = replace parent behaviour",
R`class Calc
{
    public int Add(int a, int b) => a + b;
    public double Add(double a, double b) => a + b;   // overload
    public virtual string Name() => "Calc";
}
class SciCalc : Calc
{
    public override string Name() => "SciCalc";       // override
}`,
[["Can you overload by return type only?","No. Parameter count, type or order must differ."],["Can static methods be overridden?","No."]]);

add("C#","OOP","What is the difference between override and new (method hiding)?",
"override replaces the virtual method, so the object type decides. new hides the parent method, so the reference type decides.",
"override → object wins. new → reference wins",
R`class P { public virtual void A() => Console.WriteLine("P.A"); public void B() => Console.WriteLine("P.B"); }
class C : P { public override void A() => Console.WriteLine("C.A"); public new void B() => Console.WriteLine("C.B"); }

P x = new C();
x.A();   // C.A
x.B();   // P.B`,
[["What does sealed override do?","Stops further overriding of that method in lower child classes."]]);

add("C#","OOP","Abstract class vs Interface?",
"An abstract class shares base state and code among related classes (single inheritance). An interface is a contract that any class or struct can implement (many allowed).",
"Abstract = IS-A with shared code. Interface = CAN-DO",
R`abstract class Machine
{
    public int Id { get; set; }
    public void Log() => Console.WriteLine(Id);  // shared code
    public abstract void Start();                // must override
}
interface IMaintainable { void Service(); }

class CNC : Machine, IMaintainable
{
    public override void Start() { }
    public void Service() { }
}`,
[["Can we create an object of an abstract class?","No."],["Can an interface have a method body?","Yes, default interface methods from C# 8."],["Can an abstract class have a constructor?","Yes. It runs when a derived object is created."]]);

add("C#","OOP","What are sealed and static classes?",
"sealed prevents inheritance. A static class cannot be instantiated or inherited and contains only static members.",
"sealed = no children. static = no objects",
R`public sealed class TokenService { }
public static class LotHelper
{
    public static bool IsValid(this string lotId) => lotId.StartsWith("LOT");  // extension method
}
Console.WriteLine("LOT1001".IsValid());`,
[["Where must extension methods live?","In a non-generic, non-nested static class, with this on the first parameter."],["Can a static class have a constructor?","Only a static constructor, which runs once."]]);

add("C#","OOP","Explain the access modifiers.",
"public: anywhere. private: same type. protected: type and derived. internal: same assembly. protected internal: same assembly OR derived. private protected: same assembly AND derived.",
"protected internal = OR. private protected = AND",
R`public class Lot
{
    public int Id;
    private string secret;
    protected string Step;
    internal int Qty;
    protected internal int A;
    private protected int B;
}`,
[["Default for a class member?","private."],["Default for a top-level class?","internal."]]);

add("C#","SOLID","Explain SOLID principles.",
"S: one reason to change. O: open for extension, closed for modification. L: child must safely replace parent. I: small focused interfaces. D: depend on abstractions.",
"Single, Open, Liskov, Interface, Dependency",
R`public interface INotifier { void Send(string msg); }          // I: small contract
public class EmailNotifier : INotifier { public void Send(string m) { } }
public class SmsNotifier   : INotifier { public void Send(string m) { } }  // O: add, don't edit

public class CampaignService                     // S: campaign logic only
{
    private readonly INotifier _n;
    public CampaignService(INotifier n) => _n = n;   // D
    public void Launch() => _n.Send("Launched");
}`,
[["Give an LSP violation.","A child that throws NotSupportedException for a parent method, e.g. Penguin overriding Bird.Fly()."],["DIP vs DI?","DIP is the principle. Dependency Injection is a technique to apply it."]]);

add("C#","Patterns","What is the Factory pattern?",
"It creates objects without exposing the creation logic to the caller.",
"Ask the factory, don't use new everywhere",
R`interface IMachine { void Start(); }
class Cnc : IMachine { public void Start() { } }
class Robot : IMachine { public void Start() { } }

static class MachineFactory
{
    public static IMachine Create(string type) => type switch
    {
        "CNC" => new Cnc(),
        "Robot" => new Robot(),
        _ => throw new ArgumentException("Unknown type")
    };
}`,
[["Benefit?","Callers depend on the interface, and creation changes happen in one place."]]);

add("C#","Patterns","What is the Strategy pattern?",
"It defines multiple algorithms or business rules behind one interface and selects one at runtime.",
"Same job, swappable rule",
R`interface IQualityCheck { void Validate(); }
class BasicQuality : IQualityCheck { public void Validate() => Console.WriteLine("Basic"); }
class AdvancedQuality : IQualityCheck { public void Validate() => Console.WriteLine("Advanced"); }
class QualityService { public void Check(IQualityCheck s) => s.Validate(); }

new QualityService().Check(new AdvancedQuality());`,
[["Factory vs Strategy?","Factory decides which object to create. Strategy decides which behaviour to run."]]);

add("C#","Patterns","What is the Singleton pattern?",
"Only one instance of a class is created, with a common access point.",
"private constructor + static Lazy instance",
R`public sealed class AppConfig
{
    private static readonly Lazy<AppConfig> _i = new(() => new AppConfig());
    public static AppConfig Instance => _i.Value;
    private AppConfig() { }
}`,
[["Is Lazy<T> thread-safe?","Yes with its default mode, for creating the instance. Mutable state inside still needs protection."],["Singleton pattern vs AddSingleton?","The pattern enforces it in the class. AddSingleton lets the DI container manage one instance, which is easier to test."]]);

add("C#","Patterns","What is the Observer pattern?",
"Multiple subscribers are notified automatically when an event occurs. In C# it is done with events and delegates.",
"One event, many listeners",
R`class Lot
{
    public event Action<string>? LotCompleted;
    public void Complete() => LotCompleted?.Invoke("LOT001");
}
var lot = new Lot();
lot.LotCompleted += id => Console.WriteLine($"Alert {id}");
lot.LotCompleted += id => Console.WriteLine($"Report {id}");
lot.Complete();`,
[["Can events cause memory leaks?","Yes. A long-lived publisher keeps subscribers alive until they unsubscribe with -=."]]);

add("C#","Patterns","What is the State pattern?",
"An object changes behaviour when its state changes. Each state is a separate class, avoiding large if/switch blocks.",
"Lot lifecycle: Created → InProcess → Completed",
R`interface ILotState { ILotState Next(); }
class Completed : ILotState { public ILotState Next() => throw new InvalidOperationException(); }
class InProcess : ILotState { public ILotState Next() => new Completed(); }
class Created   : ILotState { public ILotState Next() => new InProcess(); }`,
[["State vs Strategy?","Strategy is chosen by the caller. State transitions are driven by the object's current state."]]);

add("C#","Language","What are Generics and constraints?",
"Generics let you write reusable, type-safe code for different types. where constraints restrict what T can be.",
"One class, many types, no casting",
R`public interface IEntity { int Id { get; } }
public class Repository<T> where T : class, IEntity, new()
{
    private readonly List<T> _items = new();
    public void Add(T item) => _items.Add(item);
    public T? Find(int id) => _items.FirstOrDefault(x => x.Id == id);
}`,
[["What does new() mean?","T needs a public parameterless constructor."],["Benefit over object?","Compile-time type safety and no boxing for value types."]]);

add("C#","Language","What are covariance and contravariance?",
"Covariance (out) lets a more derived type be used where a base type is expected, for output. Contravariance (in) lets a consumer of a base type be used where a consumer of a derived type is expected.",
"out = produce, Dog→Animal. in = consume, Animal→Dog",
R`IEnumerable<string> s = new List<string>();
IEnumerable<object> o = s;                 // covariance

Action<object> printAny = x => Console.WriteLine(x);
Action<string> printStr = printAny;        // contravariance`,
[["Is List<T> covariant?","No. List<T> both reads and writes, so it is invariant."]]);

add("C#","Language","Value type vs Reference type. Struct vs Class?",
"A value type holds its value, so assignment copies it. A reference type holds a reference, so assignment copies the reference.",
"struct copies data, class copies address",
R`struct PointS { public int X; }
class PointC { public int X; }

var a = new PointS { X = 1 }; var b = a; b.X = 2;  // a.X = 1
var c = new PointC { X = 1 }; var d = c; d.X = 2;  // c.X = 2`,
[["Are value types always on the stack?","No. They can live inside heap objects, arrays or boxes."],["Can a struct inherit?","Not from another class or struct, but it can implement interfaces."]]);

add("C#","Language","What are boxing and unboxing?",
"Boxing converts a value type to object or an interface reference, usually allocating on the heap. Unboxing extracts the value.",
"Box = wrap into heap. Unbox = cast back",
R`int n = 10;
object o = n;          // boxing
int m = (int)o;        // unboxing
// long x = (long)o;   // InvalidCastException`,
[["How to avoid boxing?","Use generics, e.g. List<int> instead of ArrayList."]]);

add("C#","Language","Why is string immutable? String vs StringBuilder?",
"A string's contents cannot change; modifying creates a new string. StringBuilder keeps a mutable buffer, so it is better for repeated concatenation in loops.",
"Few joins: string. Loop: StringBuilder",
R`var sb = new StringBuilder();
for (int i = 0; i < 1000; i++) sb.Append(i).Append(',');
string result = sb.ToString();`,
[["== on strings compares?","The contents, because string overloads ==."]]);

add("C#","Language","Class vs Record? What is a with expression?",
"Classes use reference equality by default. Record classes have compiler-generated value equality and suit DTOs. with copies a record with selected changes.",
"record = compare by values",
R`public record Lot(int Id, string Status);

var a = new Lot(101, "Created");
var b = new Lot(101, "Created");
Console.WriteLine(a == b);                    // True
var c = a with { Status = "InProcess" };      // a is unchanged`,
[["Is with a deep copy?","No, it is a shallow copy."]]);

add("C#","Language","What is pattern matching and a switch expression?",
"Concise checks on types, values and properties. A switch expression returns a value.",
"is + type / property / range",
R`if (obj is Lot lot) Console.WriteLine(lot.Id);
if (lot2 is { Status: "Completed" }) { }
if (temp is > 100 and < 200) { }

string Next(string s) => s switch
{
    "Created"   => "InProcess",
    "InProcess" => "Completed",
    _ => throw new InvalidOperationException("Invalid status")
};`,
[["What is _ ?","The discard pattern, which acts as the default case."]]);

add("C#","Language","What are nullable reference types?",
"A compile-time feature that warns about possible null use. string? may be null; string should not.",
"?. ?? ??= !",
R`string? name = null;
int? length = name?.Length;
string result = name ?? "Unknown";
name ??= "Default";`,
[["Does ! check for null at runtime?","No. It only suppresses the compiler warning."]]);

add("C#","Language","What are Span<T> and ReadOnlySpan<T>?",
"A view over contiguous memory that avoids copying. Strings use ReadOnlySpan<char> because they are immutable.",
"Slice without allocating",
R`string lotId = "LOT2026001";
ReadOnlySpan<char> year = lotId.AsSpan(3, 4);
int y = int.Parse(year);          // 2026, no substring allocation`,
[["Limitation?","It is a ref struct, so it cannot be a field of a normal class or be boxed."]]);

add("C#","Memory","Stack vs Heap?",
"Each thread has its own stack for method frames and locals, released when the method returns. The managed heap holds objects and is cleaned by the GC.",
"Stack = per thread, auto. Heap = shared, GC",
R`void Demo()
{
    int count = 5;           // local value
    var lot = new List<int>(); // reference is local, object is on heap
}`,
[["What causes StackOverflowException?","Usually very deep or infinite recursion."]]);

add("C#","Memory","How does the Garbage Collector work?",
"It reclaims memory of unreachable objects. Gen 0: new objects, collected most. Gen 1: survivors. Gen 2: long-lived, collected least.",
"0 young, 1 middle, 2 old",
R`var lot = new object();
Console.WriteLine(GC.GetGeneration(lot));  // 0
lot = null;   // eligible for collection once unreachable`,
[["What is the LOH?","Large Object Heap, for objects of about 85,000 bytes or more."],["Should you call GC.Collect()?","Normally no. Let the runtime decide."]]);

add("C#","Memory","What is IDisposable and the using statement?",
"Dispose releases resources such as connections, files and streams deterministically. using calls Dispose even if an exception occurs.",
"GC frees memory; Dispose frees resources",
R`await using var con = new MySqlConnection(cs);
await con.OpenAsync();
await using var cmd = new MySqlCommand("SELECT 1", con);
await cmd.ExecuteScalarAsync();`,
[["Dispose vs finalizer?","You call Dispose. The GC runs a finalizer at an unpredictable time."]]);

add("C#","Memory","How do you debug a memory leak in production?",
"Monitor process memory, heap size, allocation rate and GC. Take snapshots, compare growing types and GC roots. Check static collections, unbounded caches, event subscriptions and undisposed resources. Fix, then verify with a long load test.",
"Monitor → Snapshot → Compare → Root → Fix → Load test",
R`dotnet-counters monitor -p <pid>
dotnet-gcdump collect -p <pid>
dotnet-dump collect -p <pid>
dotnet-dump analyze <dumpfile>
> dumpheap -stat
> gcroot <address>`,
[["Can managed code leak memory?","Yes, when objects remain reachable although no longer needed."]]);

add("C#","Exceptions","How do you handle exceptions? Why custom exceptions?",
"Catch specific exceptions first. Custom exceptions separate business failures from technical ones. finally always used for cleanup.",
"Specific before general",
R`public class LotNotFoundException : Exception
{
    public LotNotFoundException(string id) : base($"Lot {id} not found") { }
}
try { Process(); }
catch (LotNotFoundException ex) { logger.LogWarning(ex, "Business error"); }
catch (Exception ex) { logger.LogError(ex, "Unexpected"); throw; }`,
[["throw vs throw ex?","throw keeps the original stack trace. throw ex resets it."]]);

add("C#","Concurrency","Process vs Thread vs Task?",
"A process is a running app with its own memory. A thread is an execution unit inside it. A task is a higher-level operation that may use a thread pool thread.",
"Process ⊃ Thread. Task = promise of work",
R`var t = new Thread(() => Console.WriteLine("thread")); t.Start();
await Task.Run(() => Console.WriteLine("pool thread"));`,
[["Does every Task need a thread?","No. Pending I/O does not block a dedicated thread."]]);

add("C#","Concurrency","How do async and await work?",
"await pauses the method without blocking the thread until the operation completes, then resumes. It improves scalability for I/O-bound work.",
"await = release the thread, come back later",
R`public async Task<(User, List<Order>)> LoadAsync(int id)
{
    Task<User> u = GetUserAsync(id);
    Task<List<Order>> o = GetOrdersAsync(id);
    await Task.WhenAll(u, o);          // run concurrently
    return (await u, await o);
}`,
[["Why avoid .Result and .Wait()?","They block threads and can deadlock where there is a synchronization context."],["Why avoid async void?","Exceptions cannot be awaited or caught by the caller. Use only for event handlers."],["Does async/await prevent deadlocks?","No."]]);

add("C#","Concurrency","lock vs Monitor vs Mutex vs SemaphoreSlim?",
"lock: simple, in-process. Monitor: adds timeouts. Mutex: can work across processes when named. SemaphoreSlim: allows N at once and supports WaitAsync.",
"lock 1, semaphore N, mutex cross-process",
R`private readonly SemaphoreSlim _gate = new(1, 1);
public async Task UpdateAsync()
{
    await _gate.WaitAsync();
    try { await SaveAsync(); }
    finally { _gate.Release(); }
}`,
[["Can you await inside lock?","No, the compiler disallows it. Use SemaphoreSlim."],["What is Interlocked?","Atomic operations such as Interlocked.Increment(ref count)."]]);

add("C#","Concurrency","What is a deadlock and how do you prevent it?",
"Threads hold resources and wait for each other forever. Prevent with consistent lock order, minimal nesting and timeouts.",
"Same order, always",
R`void Transfer(Account a, Account b)
{
    var first  = a.Id < b.Id ? a : b;
    var second = a.Id < b.Id ? b : a;
    lock (first.Sync)
    lock (second.Sync) { /* transfer */ }
}`,
[["Race condition?","The result depends on timing of unsynchronized access to shared data."]]);

add("C#","Concurrency","Which concurrent collections does .NET provide?",
"ConcurrentDictionary, ConcurrentQueue, ConcurrentStack, ConcurrentBag, BlockingCollection. Channels suit async producer-consumer.",
"Add Concurrent to the normal name",
R`var counts = new ConcurrentDictionary<string, int>();
counts.AddOrUpdate("LOT001", 1, (key, old) => old + 1);`,
[["Is List<T> safe for concurrent writes?","No."]]);

add("C#","Delegates & LINQ","What are delegates, multicast delegates and events?",
"A delegate is a type-safe method reference. Multicast holds several methods, run in subscription order. An event restricts outsiders to += and -=.",
"Delegate = method variable",
R`delegate void LotDelegate(string id);

LotDelegate del = ProcessLot;
del += SaveLot;
del += NotifyUser;
del("LOT001");`,
[["Func vs Action vs Predicate?","Func returns a value, Action returns void, Predicate<T> returns bool."],["If one multicast method throws?","The remaining ones do not run."]]);

add("C#","Delegates & LINQ","IEnumerable vs IQueryable? Deferred execution?",
"IEnumerable runs operations in memory. IQueryable builds an expression tree that EF Core translates to SQL. Deferred queries run only when enumerated.",
"Filter in DB first, then ToList",
R`var q = context.Lots.Where(l => l.Status == "Created");  // not executed
var list = await q.Take(20).ToListAsync();               // executed`,
[["Which methods execute immediately?","ToList, ToArray, Count, First, Sum and similar."],["First vs Single?","First takes the first match. Single throws if there is more than one."]]);

add("C#","Collections","Which collection do you choose and why?",
"List: ordered data. Dictionary: lookup by key. HashSet: uniqueness. Queue: FIFO. Stack: LIFO. LinkedList: cheap insert/remove at a known node.",
"Find→Dictionary, Unique→HashSet, Order→Queue, Undo→Stack",
R`HashSet<int> ids = new() { 101, 102, 101 };
Console.WriteLine(ids.Count);        // 2

var q = new Queue<int>(new[] { 101, 102, 103 });
Console.WriteLine(q.Dequeue());      // 101
Console.WriteLine(q.Peek());         // 102

var s = new Stack<int>(); s.Push(102); s.Push(103);
Console.WriteLine(s.Pop());          // 103`,
[["Dictionary lookup complexity?","O(1) average, O(n) worst case with heavy collisions."],["Array vs List?","Array has fixed size. List grows."],["LinkedList removal cost?","O(1) if you already have the node. Searching by value is O(n)."]]);
