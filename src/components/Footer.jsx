import React from "react";
import { Button } from "./ui/button";
import { FaLinkedin } from "react-icons/fa";
import { GitBranchIcon } from "lucide-react";
import { LinkedinIcon } from "./icons/lucide-linkedin";
import { GithubIcon } from "./icons/bytesize-github";
import Link from "next/link";
import { InstagramFillIcon } from "./icons/akar-icons-instagram-fill";

function Footer() {
  return (
    <div className="felx flex-col space-y-4 p-10 bg-card border-muted-foreground border-t">
      <div className="text-center">
        <p>
          PostgreSQL Analytics Portfolio &#8226; CTE &#8226; Window Functions
          &#8226; JOIN &#8226; Aggregate Functions &#8226; reference
        </p>
        <p>
          Built as a technical. All data is synthetic. Queries tested on
          PostgreSQL.
        </p>
      </div>
      <div className="flex space-x-3 justify-center items-center">
        <Button asChild variant="outline" size="icon">
          <Link
            href="https://www.linkedin.com/in/najmi-5b2966377"
            target="_blank"
            rel="noopener noreferrer"
          >
            <LinkedinIcon />
          </Link>
        </Button>
        <Button asChild variant="outline" size="icon">
          <Link
            href="https://github.com/Najmi-nofel"
            target="_blank"
            rel="noopener noreferrer"
          >
            <GithubIcon />
          </Link>
        </Button>
        <Button asChild variant="outline" size="icon">
          <Link
            href="https://www.instagram.com/najmibslmh/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <InstagramFillIcon />
          </Link>
        </Button>
      </div>
    </div>
  );
}

export default Footer;
