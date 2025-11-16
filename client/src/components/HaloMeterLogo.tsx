interface HaloMeterLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function HaloMeterLogo({ size = "md", className = "" }: HaloMeterLogoProps) {
  const sizeClasses = {
    sm: "w-10 h-10 text-lg",
    md: "w-12 h-12 text-xl",
    lg: "w-20 h-20 text-3xl",
  };

  return (
    <div
      className={`relative ${sizeClasses[size]} ${className}`}
      data-testid="logo-halometer"
    >
      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary via-halometer-blue to-primary opacity-20 animate-pulse-radar" />
      <div className="relative w-full h-full rounded-full bg-gradient-to-br from-primary to-halometer-blue flex items-center justify-center font-bold text-primary-foreground shadow-lg">
        H
      </div>
    </div>
  );
}
