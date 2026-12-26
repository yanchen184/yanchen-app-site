using System; using System.Diagnostics; using System.IO; using System.Threading; using System.Collections.Generic; using System.Runtime.InteropServices;
class Lab {
  [DllImport("kernel32.dll")] static extern IntPtr CreateEvent(IntPtr a,bool m,bool i,string n);
  static double Arg(string[] a,int i,double d){return a.Length>i?double.Parse(a[i]):d;}
  static int Main(string[] a){
    if(a.Length<2){Console.WriteLine("lab cpu <sec> <threads> | mem <sec> <MB/s> <capMB> | disk <sec> <MB/s> <file> | handle <sec> <per sec>");return 2;}
    double sec=Arg(a,1,10); var sw=Stopwatch.StartNew();
    if(a[0]=="cpu"){ int n=(int)Arg(a,2,8); var ts=new List<Thread>();
      for(int i=0;i<n;i++){var t=new Thread(()=>{double x=1;while(sw.Elapsed.TotalSeconds<sec){for(int k=0;k<100000;k++)x=Math.Sqrt(x+k);}});t.Start();ts.Add(t);}
      foreach(var t in ts)t.Join(); }
    else if(a[0]=="mem"){ double rate=Arg(a,2,300),cap=Arg(a,3,3000); var l=new List<byte[]>(); var rnd=new Random(1);
      while(sw.Elapsed.TotalSeconds<sec){ if(l.Count*10<cap && l.Count*10<rate*sw.Elapsed.TotalSeconds){var b=new byte[10<<20];rnd.NextBytes(b);l.Add(b);} else Thread.Sleep(5);} GC.KeepAlive(l); }
    else if(a[0]=="disk"){ double rate=Arg(a,2,100); string f=a[3]; var b=new byte[4<<20]; new Random(1).NextBytes(b); long done=0;
      using(var s=new FileStream(f,FileMode.Create,FileAccess.Write,FileShare.None,4096,FileOptions.WriteThrough|FileOptions.DeleteOnClose)){
        while(sw.Elapsed.TotalSeconds<sec){ if(done<rate*1048576*sw.Elapsed.TotalSeconds){ if(s.Position>=(512L<<20))s.Position=0; s.Write(b,0,b.Length); done+=b.Length;} else Thread.Sleep(2);} } Console.WriteLine(done); }
    else if(a[0]=="handle"){ double rate=Arg(a,2,10); long n=0; while(sw.Elapsed.TotalSeconds<sec){ if(n<rate*sw.Elapsed.TotalSeconds){CreateEvent(IntPtr.Zero,true,false,null);n++;} else Thread.Sleep(10);} Console.WriteLine(n); }
    else return 2; return 0; } }
