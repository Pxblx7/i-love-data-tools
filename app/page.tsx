import Link from "next/link";
import { Shield, FileJson, ArrowLeftRight, Layers, Lock, Zap, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const tools = [
  {
    href: "/json-editor",
    icon: FileJson,
    title: "JSON Editor & Validator",
    description:
      "Pretty-print, minify, validate syntax, and navigate your JSON in a tree view — powered by CodeMirror.",
    badge: "Editor",
    cta: "Open Editor",
  },
  {
    href: "/csv-json",
    icon: ArrowLeftRight,
    title: "CSV ↔ JSON Converter",
    description:
      "Smart delimiter detection for comma, semicolon, tab, and pipe. Live data preview included.",
    badge: "Converter",
    cta: "Convert Now",
  },
  {
    href: "/flattener",
    icon: Layers,
    title: "JSON Flattener",
    description:
      "Collapse nested objects into dot-notation keys (user.address.city) and unflatten back. The Excelizer.",
    badge: "Transform",
    cta: "Flatten JSON",
  },
  {
    href: "/pii-scrubber",
    icon: Shield,
    title: "PII Scrubber",
    description:
      "Auto-detect and redact emails, credit cards, phone numbers, and IPs using local regex — nothing leaves your browser.",
    badge: "Privacy",
    cta: "Scrub PII",
  },
];

const features = [
  {
    icon: Lock,
    title: "100% Client-Side",
    description: "Every operation runs in your browser. No data is ever sent to a server.",
  },
  {
    icon: Zap,
    title: "No Page Reloads",
    description: "Instant navigation between tools. Fast, focused, distraction-free.",
  },
  {
    icon: EyeOff,
    title: "Zero Ads, Zero Tracking",
    description: "No analytics, no cookies, no ads. Just the tools you need.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="border-b bg-gradient-to-b from-primary/5 to-background">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center flex flex-col items-center gap-6">
          <Badge variant="success" className="gap-1.5 text-sm px-3 py-1 whitespace-normal">
            <Shield className="size-3.5 shrink-0" />
            Client-Side Only — Your data never leaves your browser
          </Badge>

          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Data tools that respect
            <br />
            <span className="text-primary">your privacy.</span>
          </h1>

          <p className="max-w-xl text-muted-foreground text-lg">
            JSON editor, CSV converter, JSON flattener, and PII scrubber — all running locally.
            No ads, no servers, no nonsense.
          </p>

          <div className="flex items-center gap-3">
            <Button asChild size="lg">
              <Link href="/json-editor">Start with JSON Editor</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/pii-scrubber">Scrub PII</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Tool grid */}
      <section className="mx-auto max-w-7xl px-4 py-12 w-full">
        <h2 className="text-xl font-semibold mb-6 text-center text-muted-foreground">All Tools</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tools.map(({ href, icon: Icon, title, description, badge, cta }) => (
            <Link key={href} href={href} className="group block focus:outline-none">
              <Card className="h-full transition-all duration-200 hover:border-primary/50 hover:shadow-md group-focus-visible:ring-2 group-focus-visible:ring-ring">
                <CardHeader className="items-center text-center pb-2">
                  <div className="rounded-xl bg-primary/10 p-3 mb-2 group-hover:bg-primary/20 transition-colors">
                    <Icon className="size-7 text-primary" />
                  </div>
                  <Badge variant="outline" className="text-xs">{badge}</Badge>
                  <CardTitle className="text-base mt-1">{title}</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <CardDescription className="text-sm leading-relaxed">{description}</CardDescription>
                </CardContent>
                <CardFooter className="justify-center pt-0">
                  <Button variant="ghost" size="sm" className="text-primary group-hover:text-primary" tabIndex={-1}>
                    {cta} →
                  </Button>
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Feature highlights */}
      <section className="border-t bg-muted/20">
        <div className="mx-auto max-w-4xl px-4 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex flex-col items-center text-center gap-3">
                <div className="rounded-full bg-primary/10 p-3">
                  <Icon className="size-5 text-primary" />
                </div>
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
