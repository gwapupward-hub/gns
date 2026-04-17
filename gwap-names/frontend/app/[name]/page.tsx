import { resolveName } from "../../lib/api";
import { notFound } from "next/navigation";

export default async function NameProfilePage({
  params,
}: {
  params: { name: string };
}) {
  const record = await resolveName(params.name).catch(() => null);
  if (!record) notFound();

  return (
    <div className="min-h-screen px-6 pt-24 pb-16 max-w-2xl mx-auto">
      <p className="text-xs text-green-gwap tracking-[0.3em] mb-8 opacity-60">
        [PROFILE] PUBLIC NAME
      </p>

      <div className="relative bracket p-8 border border-white/5 mb-8">
        <h1 className="text-4xl font-black text-green-gwap mb-1">
          {params.name}<span className="text-white/30">.gwap</span>
        </h1>
        <div className="flex items-center gap-2 mt-2">
          <div className="pulse-dot" />
          <span className="text-xs text-white/30">registered on Solana</span>
        </div>
      </div>

      <div className="space-y-px">
        <div className="flex justify-between p-4 bg-white/[0.02]">
          <span className="text-xs text-white/30 tracking-widest">OWNER</span>
          <span className="font-mono text-xs text-white/60">
            {record.owner?.slice(0, 8)}…{record.owner?.slice(-6)}
          </span>
        </div>
        <div className="flex justify-between p-4 bg-white/[0.02]">
          <span className="text-xs text-white/30 tracking-widest">REGISTERED</span>
          <span className="text-xs text-white/60">
            {new Date(record.registeredAt * 1000).toLocaleDateString()}
          </span>
        </div>
        {record.metadataUri && (
          <div className="flex justify-between p-4 bg-white/[0.02]">
            <span className="text-xs text-white/30 tracking-widest">METADATA</span>
            <a
              href={record.metadataUri}
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-gwap text-xs underline underline-offset-4"
            >
              view →
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
