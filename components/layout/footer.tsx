import { Database } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Footer() {
  return (
    <footer className="border-t mt-auto py-6">
      <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <Database className="size-4 text-primary" />
          <span>i-love-data-tools</span>
          <span className="text-muted-foreground/50">·</span>
          <span>Your data never leaves your browser.</span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
          <a
            href="https://ko-fi.com/pabloarroyo"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button
              variant="outline"
              size="sm"
              className="gap-2 border-primary/20 hover:border-primary/40 hover:bg-primary/10 text-primary"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="size-4"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path d="M23.881 8.948c-.773-4.085-4.859-4.593-4.859-4.593H.723c-.604 0-.679.798-.679.798s-.082 7.324-.022 11.822c.164 2.424 2.586 2.672 2.586 2.672s8.267-.023 11.966-.049c2.438-.426 2.683-2.566 2.658-3.734 4.352.24 7.422-2.831 6.649-6.916zm-11.062 3.511c-1.246 1.453-4.011 3.976-4.011 3.976s-.121.119-.31.023c-.076-.057-.108-.09-.108-.09-.443-.441-3.368-3.049-4.051-3.954-1.09-1.465-1.083-3.189.043-4.181 1.096-.948 2.85-.807 3.966.1a3.02 3.02 0 0 1 .159.13l.114.122.115-.121a2.844 2.844 0 0 1 .16-.13c1.117-.907 2.871-1.048 3.967-.1 1.125.992 1.134 2.716.044 4.181zm7.42 2.766c-1.815 0-2.846-2.028-2.846-2.028V6.637s1.396-.118 2.812-.046c.866.045 2.122.257 2.378 1.94.316 2.121-.191 4.542-2.344 4.697z" />
              </svg>
              Buy me a coffee
            </Button>
          </a>

          <p className="text-center sm:text-left">
            Designed and built by{" "}
            <a
              href="https://www.pxblx.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-primary hover:underline"
            >
              Pablo Arroyo, Forward Deployed / Solutions Engineer
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
