
function PageHeading({
  children,
  subtitle,
  className = "",
  as: Heading = "h1",
}) {
  return (
    <div className={className}>
      <Heading className="display-font text-5xl font-medium leading-[0.91] tracking-wide text-charcoal sm:text-6xl">
        {children}
      </Heading>

      {subtitle && (
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {subtitle}
        </p>
      )}
    </div>
  );
}

export default PageHeading;
