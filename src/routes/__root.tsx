import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { createRootRoute, Link, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { BookOpenText, Code, School } from "lucide-react";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import { Menu } from "lucide-react";

export const Route = createRootRoute({
  component: () => (
    <>
      <div className="px-4 size-full">
        <div className="border-l border-r border-dashed mx-auto h-full container min-h-dvh">
          <div className="mx-auto p-4 border-b border-dashed">
            <div className="bg-card flex items-center rounded-lg border p-4 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center">
                <h1 className="text-xl font-bold text-foreground sm:text-2xl">
                  whatlas
                </h1>
                <span className="mt-1 text-xs text-foreground sm:ml-2 sm:text-sm">
                  by{" "}
                  <a
                    href="https://velolib.github.io/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 underline"
                  >
                    malik
                  </a>
                </span>
              </div>
              <div className="ml-auto hidden gap-2 md:flex">
                <Button variant={"outline"} asChild>
                  <Link to="/">
                    <BookOpenText className="size-4.5" />
                    <span>Home</span>
                  </Link>
                </Button>
                <Button variant={"outline"} asChild>
                  <a
                    href="https://github.com/velolib/whatlas"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Code className="size-4.5" />
                    <span>Source Code</span>
                  </a>
                </Button>
              </div>
              <ModeToggle />
              {/* Mobile navigation: Drawer */}
              <div className="ml-2 flex gap-2 md:hidden">
                <Drawer>
                  <DrawerTrigger asChild>
                    <Button variant="outline" size="icon">
                      <Menu className="size-5" />
                      <span className="sr-only">Open navigation</span>
                    </Button>
                  </DrawerTrigger>
                  <DrawerContent className="p-4">
                    <div className="mt-4 flex flex-col gap-2">
                      <Button variant="outline" asChild>
                        <Link to="/">
                          <School className="size-4.5" />
                          <span>Home</span>
                        </Link>
                      </Button>
                      <Button variant="outline" asChild>
                        <a
                          href="https://github.com/velolib/8sched"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Code className="size-4.5" />
                          <span>Source Code</span>
                        </a>
                      </Button>
                    </div>
                  </DrawerContent>
                </Drawer>
              </div>
            </div>
          </div>
          {/* Main content with container padding */}
          <div className="mx-auto p-4 h-full">
            <Outlet />
          </div>
        </div>
      </div>
      <TanStackRouterDevtools />
    </>
  ),
});
