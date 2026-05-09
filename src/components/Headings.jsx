import React from "react";

const Title = (props) => {
  const { children, className, variant = "title" } = props;
  const variants = {
    title: "text-3xl",
    subTitle: "text-2xl",
  };
  const tags = {
    title: "h2",
    subTitle: "h3",
  };

  const Tag = tags[variant] || "h2";
  const selectedVariant = variants[variant] || variants.title;
  return (
    <>
      <Tag className={`font-bold ${selectedVariant} ${className}`}>
        {children}
      </Tag>
    </>
  );
};

const Description = (props) => {
  const { children, className, variant = "main" } = props;
  const variants = {
    main: "text-xl",
    subDesc: "max-w-xl text-lg",
  };

  const selectedVariant = variants[variant] || variants.main;

  return (
    <>
      <p
        className={`text-muted-foreground leading-relaxed  my-5 ${selectedVariant} ${className}`}
      >
        {children}
      </p>
    </>
  );
};

const Headings = (props) => {
  const { children, className, variant = "main" } = props;
  const variants = {
    main: "max-w-xl text-xl",
    subDesc: "text-lg",
  };
  const selectedVariant = variants[variant] || variants.main;
  return <div className={`${selectedVariant} ${className}`}>{children}</div>;
};

export { Headings, Title, Description };
