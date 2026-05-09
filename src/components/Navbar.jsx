import { Database } from "lucide-react";
import React from "react";
import { Button } from "./ui/button";
import ModeToggle from "./darkmode-toggle";
import Link from "next/link";

function Navbar() {
  return (
    <nav className="flex sticky top-0 z-10 p-2 bg-accent border-b-accent-foreground border-2 justify-between">
      <div className="flex items-center gap-2">
        <Database />

        <p className="text-3xl">
          <Link href="#">SQL Analytics Portofolio</Link>
        </p>
      </div>

      <div className="mr-9 gap-3 flex">
        <Button variant="link" asChild>
          <Link href="#schema">Schema</Link>
        </Button>
        <Button variant="link" asChild>
          <Link href="#cte">CTE</Link>
        </Button>
        <Button variant="link" asChild>
          <Link href="#windown-function">Windown Function</Link>
        </Button>
        <Button variant="link" asChild>
          <Link href="#join">Joins</Link>
        </Button>
        <Button variant="link" asChild>
          <Link href="#aggregates">Aggregates</Link>
        </Button>
        <ModeToggle />
      </div>
    </nav>
  );
}

export default Navbar;
