type AdminHeaderProps = {
  adminEmail: string;
  title: string;
  subtitle?: string;
};

export function AdminHeader({ adminEmail, title, subtitle }: AdminHeaderProps) {
  return (
    <div className="border-b border-zinc-200 pb-5 dark:border-zinc-800">
      <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
        {title}
      </h1>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
        {subtitle ?? (
          <>
            Signed in as <span className="font-medium">{adminEmail}</span>
          </>
        )}
      </p>
    </div>
  );
}
