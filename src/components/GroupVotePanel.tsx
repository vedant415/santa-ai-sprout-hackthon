import { useState } from 'react';
import { Award, Check, Copy, RefreshCw, Users, Vote } from 'lucide-react';
import type { ElfId, GroupVoteSession } from '../types/workshop';
import { ELF_PROFILES } from '../data/characters';

interface GroupVotePanelProps {
  session: GroupVoteSession;
  userVotedElfId: ElfId | null;
  isVoting: boolean;
  voteError: string | null;
  onCastVote: (elfId: ElfId) => void;
  onRefreshVotes: () => void;
  onLetSantaDecide: () => void;
}

export function GroupVotePanel({
  session,
  userVotedElfId,
  isVoting,
  voteError,
  onCastVote,
  onRefreshVotes,
  onLetSantaDecide,
}: GroupVotePanelProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?session=${session.sessionId}`
      : `?session=${session.sessionId}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2400);
  };

  const totalVotes = session.voterCount || 0;

  return (
    <section className="mt-8 rounded-2xl border border-[#dab358]/35 p-6 sm:p-7 workshop-glass-elevated">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#f0cf7b]">
            <Users className="h-4 w-4" />
            <span>Live Secret Santa &amp; Group Gift Vote</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#f6f2e8]">
            Let Friends &amp; Family Vote Before Santa Decides
          </h2>
          <p className="mt-1 text-xs text-[#b3c7be]">
            Share this live link so others can cast votes on the three elf
            picks for {session.recipient.recipientName}. Tallies refresh
            automatically every few seconds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-2 rounded-xl border border-[#dab358]/40 bg-[#dab358]/15 px-4 py-2 text-xs font-semibold text-[#f0cf7b] transition-colors hover:bg-[#dab358]/25 whitespace-nowrap cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>Voting Link Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Voting Link</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onRefreshVotes}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3.5 py-2 text-xs font-medium text-[#f6f2e8] transition-colors hover:border-[#dab358]/50 whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh ({totalVotes})</span>
          </button>

          <button
            type="button"
            onClick={onLetSantaDecide}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#dab358] px-4 py-2 text-xs font-semibold text-[#061812] transition-colors hover:bg-[#f0cf7b] whitespace-nowrap cursor-pointer"
          >
            <Award className="h-3.5 w-3.5" />
            <span>Let Santa Break the Tie</span>
          </button>
        </div>
      </div>

      {voteError && (
        <p className="mt-3 text-xs text-rose-300">{voteError}</p>
      )}

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        {session.recommendations.map((rec) => {
          const char = ELF_PROFILES[rec.elfId];
          const count = session.votes[rec.elfId] || 0;
          const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
          const hasVotedForThis = userVotedElfId === rec.elfId;

          return (
            <div
              key={rec.elfId}
              className={`flex flex-col justify-between rounded-xl border p-4 ${
                hasVotedForThis
                  ? 'border-[#dab358]/60 bg-[#dab358]/10'
                  : 'border-white/12 bg-[#04110c]/70'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-semibold ${char.textAccentClass}`}>
                    {rec.characterName}
                  </span>
                  <span className="font-mono-tabular text-xs font-semibold text-[#f0cf7b]">
                    {count} {count === 1 ? 'vote' : 'votes'} ({pct}%)
                  </span>
                </div>
                <p className="mt-1.5 font-display text-base font-semibold text-[#f6f2e8]">
                  {rec.giftRecommendation}
                </p>

                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#dab358] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={isVoting || userVotedElfId !== null}
                onClick={() => onCastVote(rec.elfId)}
                className={`mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  hasVotedForThis
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                    : userVotedElfId !== null
                      ? 'border border-white/10 text-[#b3c7be]/50 cursor-not-allowed'
                      : 'border border-[#dab358]/40 bg-[#dab358]/10 text-[#f0cf7b] hover:bg-[#dab358]/25'
                }`}
              >
                {hasVotedForThis ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Your Vote</span>
                  </>
                ) : (
                  <>
                    <Vote className="h-3.5 w-3.5" />
                    <span>
                      {userVotedElfId ? 'Vote Recorded' : `Vote for ${char.givenName}`}
                    </span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
