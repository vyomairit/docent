import { useParams } from "react-router";
import { ErrorMessage } from "../components/ErrorMessage";
import { PageBody, PageHeader } from "../components/Page";
import { PlanSummary } from "../features/approvals/PlanSummary";
import { ReviewForm } from "../features/approvals/ReviewForm";
import { DecisionResult, DecisionVerdict } from "../features/decision/DecisionResult";
import { ProgressSteps } from "../features/decision/ProgressSteps";
import { useDecision } from "../hooks/useDecision";
import { useDecisionStore } from "../stores/decisionStore";
import type { DecisionReply } from "../types/decision";

export function DecisionPage() {
  const { id = "" } = useParams();
  const { decision, error } = useDecision(id);
  const reply = useDecisionStore((state) => state.reply);

  if (!decision) {
    return (
      <PageBody>
        {error ? <ErrorMessage>{error}</ErrorMessage> : <p role="status">Loading decision…</p>}
      </PageBody>
    );
  }

  const { status, plan } = decision;
  const onReply = (message: DecisionReply) => reply(decision.id, message);
  const hasResult = status === "awaiting_final_approval" || status === "complete";

  return (
    <article key={decision.id}>
      <PageHeader>
        <div className="grid gap-x-8 gap-y-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <h1 className="max-w-3xl text-xl leading-snug lg:text-2xl">{decision.question}</h1>
          <ProgressSteps status={status} />
        </div>
        {plan && hasResult && <DecisionVerdict decision={decision} />}
        {status === "awaiting_clarification" && (
          <ReviewForm
            key={status}
            label={decision.clarification ?? "What else should Docent know?"}
            sendLabel="Send answer"
            sendAction="answer"
            onReply={onReply}
          />
        )}
        {status === "awaiting_plan_approval" && (
          <ReviewForm
            key={status}
            label="What should change in this plan?"
            approveLabel="Approve and start research"
            sendLabel="Send changes"
            sendAction="revise"
            onReply={onReply}
          />
        )}
        {status === "awaiting_final_approval" && (
          <ReviewForm
            key={status}
            label="What should Docent reconsider?"
            approveLabel="Approve decision"
            sendLabel="Send back for rescoring"
            sendAction="revise"
            onReply={onReply}
          />
        )}
      </PageHeader>
      <PageBody>
        {error && (
          <div className="mb-6">
            <ErrorMessage>{error}</ErrorMessage>
          </div>
        )}
        {status === "failed" && (
          <ErrorMessage>
            {decision.error ?? "This run stopped before it finished. Ask the question again."}
          </ErrorMessage>
        )}
        {plan && !hasResult && status !== "failed" && <PlanSummary plan={plan} />}
        {plan && hasResult && <DecisionResult decision={decision} plan={plan} />}
      </PageBody>
    </article>
  );
}
