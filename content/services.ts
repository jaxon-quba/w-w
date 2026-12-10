import type { Service } from './service-types'
import type { Provenance } from './types'

export const provenance: Provenance = {
  status: 'mixed',
  source: 'https://ybxlabs.com/services/*, /about-us, /terms-conditions and /privacy-policy',
  note:
    'The four public service scopes are carried forward. Each page is written from the business’s side first: the problem, what the team gets, the engineering decision, its limits, what the people running it watch for, and the handover. '
    + 'The situations, signs and examples are illustrative engineering reasoning, labeled as such, not client work or measurements. '
    + 'Handover passages describe possible deliverables; ownership, data use and responsibilities follow the published policies.',
}

export const services: Service[] = [
  {
    slug: 'ai-ml',
    name: 'AI and Machine Learning',
    short: 'AI and ML',
    summary: 'Context-aware AI workflows and large-scale model integrations, built on your data and operated by your team.',
    situation: 'Your team needs answers from its own documents, and has to show where each answer came from.',
    fit: 'We connect a model to the sources a person is allowed to see, and build the checks a reviewer needs before acting on its answer.',
    lead: 'A model can write a convincing reply from last year’s manual. We build AI workflows around the sources a person is allowed to see, the tools a model may use, and the evidence a reviewer needs before acting on its output.',
    problem: {
      heading: 'A fluent answer from the wrong document',
      paragraphs: [
        'A support writer asks how to restore an archived folder. Two documents describe the permission differently: the released operator guide, and a planning note about a future release. A model that reads the planning note will write a clear, confident and wrong instruction, and nothing in its tone will say so.',
        'The same thing happens when the useful passage sits in a document the reader has no permission to see, or when no document answers the question at all. When an answer depends on your own documents, a model alone isn’t enough. The work is in what it is allowed to read and how its answer is checked.',
      ],
    },
    outcome: {
      heading: 'Answers a reviewer can check',
      paragraphs: [
        'Your team gets a workflow in which a reply names the source it rests on, drawn only from material the person asking is allowed to see. A reviewer can open the passage and tell a wrong revision from a misreading of the right one.',
        'Our work includes connecting and routing models, retrieving information from internal collections, building agents that use approved tools, and custom model training. Start with one task. An assistant that drafts a support reply needs to read a manual; authority to change a customer record is a separate decision.',
      ],
    },
    decision: {
      heading: 'Decide where the knowledge lives before choosing a model',
      paragraphs: [
        'A frequently revised manual belongs in a source collection that can be updated. Training may be a better fit for a stable task, such as assigning a consistent category to a ticket, if there are enough labeled examples. A fixed rule for a known status code needs neither approach.',
        'Before comparing models, build a set of requests with a reviewer. Include a manual and its replacement, a useful passage the reader lacks permission to see, and a request that no document answers. Check the retrieved evidence separately from the reply.',
      ],
    },
    limits: {
      heading: 'Two models agreeing is not evidence',
      paragraphs: [
        'Compare response time and usage alongside answer quality. A smaller model might handle ticket labels well but struggle to reconcile two manuals. Two models can also agree on a claim that neither manual supports.',
        'Decide where the workflow should stop and hand the material to a person. Your team remains responsible for verifying outputs.',
      ],
    },
    watch: {
      heading: 'What the reviewer looks at',
      rows: [
        { sign: 'The reply cites the planning note, not the released guide.', meaning: 'The wrong revision was retrieved. Fix the source collection; another model would have read the same note.' },
        { sign: 'The right passage was retrieved, and the reply contradicts it.', meaning: 'The model misread its evidence. That is a fault in the prompt or the model, and it needs a different fix.' },
        { sign: 'No document answers the request.', meaning: 'The workflow should stop and hand the request to a person, not compose a reply.' },
      ],
    },
    handover: {
      heading: 'A test set your team can rerun',
      paragraphs: [
        'For a support assistant, useful handover material would pair the permitted sources, prompts and model versions with the reviewed requests and their expected evidence. An operator could then replace a manual or a model and rerun the same checks before releasing the change.',
        'As our [privacy policy](/privacy-policy) explains, we do not use private enterprise client data to train public foundation models. If the project includes a custom-trained model, identify the final artifact in the statement of work. Under the [terms](/terms-conditions), ownership of that agreed custom deliverable transfers on full payment.',
      ],
    },
    example: {
      kind: 'source-check',
      title: 'A released guide and a draft',
      context: 'A support writer is preparing instructions for restoring an archived folder. Two documents describe different permissions.',
      sources: [
        { label: 'Operator guide, §2 · Released', text: 'Only a workspace owner can restore an archived folder.' },
        { label: 'Planning note · Draft', text: 'Editors will be able to restore folders in a future release.' },
      ],
      result: { label: 'Reply for review', text: 'Contact the workspace owner to restore the folder (Operator guide, §2).' },
    },
    briefNote: 'Describe a recurring task, who may see its source material, and a wrong answer that would matter. A redacted input and the output you would accept are useful starting points.',
    shownBy: 'flavorai',
    seo: {
      title: 'AI and machine learning engineering',
      description: 'YBX Labs builds, deploys and manages context-aware AI workflows: model orchestration, retrieval over your data, agents, custom training and verification.',
    },
  },
  {
    slug: 'web3',
    name: 'Web3 and Blockchain',
    short: 'Web3',
    summary: 'Secure, high-throughput blockchain architecture and decentralized finance applications for real operations.',
    situation: 'A contract will release funds, and the business has to know when a transfer is final.',
    fit: 'We design and audit the contract together with the application and the node services that act on it.',
    lead: 'A wallet can show a transaction hash while a transfer is still pending. We design the contract, application and node services together so an operator can distinguish an approval from a change that has actually settled on the ledger.',
    problem: {
      heading: 'A transaction hash is not a payment',
      paragraphs: [
        'A customer approves a release and the wallet shows a transaction hash. Finance wants to mark the invoice paid. At that moment nothing has been recorded. The transaction may still be waiting. It may be included and then fail. On some networks even a block containing a successful release can be replaced before it becomes final.',
        'If the application treats the hash as the payment, its records and the ledger can disagree, and the first person to find out is the one answering the customer.',
      ],
    },
    outcome: {
      heading: 'One answer to “has it been paid?”',
      paragraphs: [
        'Your team gets a contract, an application and node services that agree on what each state means. An operator can start from an approval, find the expected release event and say whether the transfer has settled, without reading the contract’s code.',
        'The work includes smart contract development and auditing, decentralized finance and trading systems, decentralized applications, and node deployment and maintenance. A contract sets the rules for a transfer. The application still needs to show signers what they are authorizing and reconcile the result with its own records.',
      ],
    },
    decision: {
      heading: 'Define when a release counts',
      paragraphs: [
        'Submission is not inclusion, and inclusion is not successful execution. Choose the settlement rule alongside the business action it authorizes. An application can display a pending transfer without marking an invoice paid.',
        'Choose what belongs on a public ledger by identifying the fact that independent parties need to verify. They might need to see that funds were released, but not the invoice or the name of the person who approved it. Keep records that must be corrected or erased off the public chain.',
      ],
    },
    limits: {
      heading: 'What a clean audit does not cover',
      paragraphs: [
        'Review the permitted signing roles and the contract’s behavior on both approved and rejected releases. A clean review of the release rules says little about a stale node or a separate contract the application calls.',
        'A transfer that has settled cannot be taken back by the application. The [blockchain terms](/terms-conditions) explain the limits around irreversible transactions and third-party protocols.',
      ],
    },
    watch: {
      heading: 'What the operator checks',
      rows: [
        { sign: 'Submitted, not yet included.', meaning: 'Show the transfer as pending. Nothing has been recorded, so nothing is marked paid.' },
        { sign: 'Included, but the call reverted.', meaning: 'No funds were released. The approval is still open.' },
        { sign: 'Included and successful, short of the finality rule.', meaning: 'Wait. On some networks the block can still be replaced.' },
        { sign: 'The node reports an old block.', meaning: 'Its balance may be accurate for that block and wrong for now. Confirm the node has caught up before acting on it.' },
      ],
    },
    handover: {
      heading: 'Follow one transaction',
      paragraphs: [
        'An address alone is easy to misread. A deployment record can pair each address with its network and reviewed code version, and link to unresolved audit findings. For the escrow example, handover should let an operator start with an approval, find the expected release event and check whether the node reporting it is caught up.',
        'Document which roles can sign, without putting signing keys in the handover. Your team secures its credentials and private keys. Node maintenance and any service level are matters for the project agreement.',
      ],
    },
    example: {
      kind: 'settlement',
      title: 'An escrow release, from approval to settlement',
      context: 'Consider a payment that needs approval before a contract may release the funds.',
      states: [
        { label: 'Approved', text: 'The release has the required authorization. No transfer has been recorded.' },
        { label: 'Submitted', text: 'The signed transaction has been sent. The application shows it as pending.' },
        { label: 'Included', text: 'Check the outcome and the expected release event in the block. A reverted call did not release funds.' },
        { label: 'Settled', text: 'The successful release meets the chosen finality rule. Match the event to the original approval.' },
      ],
    },
    briefNote: 'Identify the network, the parties allowed to sign, and the off-chain action that depends on a transaction being settled. Include any contracts or nodes your team already operates.',
    seo: {
      title: 'Web3 and blockchain development',
      description: 'Secure, high-throughput blockchain architecture from YBX Labs: DeFi systems, smart contract development and auditing, decentralized apps and node management.',
    },
  },
  {
    slug: 'architectural-planning',
    name: 'Architecture Planning and Engineering',
    short: 'Architecture',
    summary: 'Multi-threaded backend systems designed for high concurrency, security and growth without friction.',
    situation: 'A customer asks for a large export, and everyone else’s work slows down while it runs.',
    fit: 'We follow the request through the system, move the heavy work to where it can wait, and tell your operators which readings mean it is time to step in.',
    lead: 'A large export should not make an ordinary page slower for everyone else. We plan and build backends in which long-running work waits its turn, ordinary requests stay quick, and the people on call can tell which of the two is in trouble.',
    problem: {
      heading: 'One heavy job, felt by everyone',
      paragraphs: [
        'A customer asks for a full year of records. The request is legitimate, and the application starts on it at once. While the file is being built, the same database is answering every other customer’s ordinary reads, and those get slower. Support hears about a slow dashboard. Nobody mentions an export.',
        'From the outside, a saturated database and a busy processor look the same: a slow request. An average across the two kinds of work can conceal a serious delay in one of them. So we start with one slow operation and one ordinary operation that must keep working beside it, and follow both through the system: where each one waits, which data it may reach, and what must finish before the user gets a response.',
      ],
    },
    outcome: {
      heading: 'A quick answer now, the file when it is ready',
      paragraphs: [
        'The customer gets an acknowledgment at once and the file when it is ready. Nobody else’s page slows down in the meantime. Your operators get a short list of readings that say whether the system is keeping up, and a written reason for every limit in the configuration.',
        'Architecture work can cover the design of concurrent services, implementation in Go or Rust, data routing and authorization, containerized deployment, vulnerability scanning and telemetry. A design for an existing system also has to account for the data already in production and the people who will operate the change.',
      ],
    },
    decision: {
      heading: 'Separate waiting from doing the work',
      paragraphs: [
        'The export moves out of the web request and into a queue. The request checks access, saves the job and returns its ID. A worker claims the job, writes the file and marks it ready. The request can finish before the file exists, provided the service remembers the work, so the job is saved before it is acknowledged.',
        'Two details decide whether this holds up. A retry of the same request has to find the saved job, not start a second export. And a worker might finish writing the file and stop before marking the job complete, so the design says how its replacement will recognize that file. Access is checked when the export is built and again at download.',
      ],
    },
    limits: {
      heading: 'Sooner is not cheaper',
      paragraphs: [
        'Moving the export into a queue lets the request return sooner. It does not make the export cheaper to run. The same rows are read and the same file is written, by a worker instead of a web process. If workers may run as many exports as they like, the slowdown comes back through the database.',
        'So the design sets a limit on simultaneous exports that leaves room for interactive queries. Adding workers can shorten the queue, or it can move the same queue into the database. A throughput or recovery target needs a workload, an environment and an acceptance test in the agreed scope.',
      ],
    },
    watch: {
      heading: 'How an operator knows when to step in',
      rows: [
        { sign: 'The oldest queued job keeps getting older, and ordinary reads stay quick.', meaning: 'Exports are behind and the database has room. Another worker would help.' },
        { sign: 'Workers wait longer for a database connection.', meaning: 'The database is the limit. Another worker would move the queue into the database, not shorten it.' },
        { sign: 'Ordinary reads slow down while exports run.', meaning: 'The export limit is too high for this workload. Lower it before adding anything.' },
      ],
    },
    handover: {
      heading: 'The assumptions behind the limits',
      paragraphs: [
        'Your team takes over the service map, the deployment configuration and the steps to release or revert a compatible build. The original workload is kept beside the chosen worker limit, with the readings that would justify changing it. A new operator needs more than a number in a configuration file.',
        'An acceptance exercise could restart a worker during an export, retry the original request and check that the requester can retrieve one completed file while another account cannot.',
      ],
    },
    example: {
      kind: 'queue',
      title: 'Two paths for one export',
      context: 'A user requests a large file. The request can finish before the file is ready, provided the service remembers the work.',
      paths: [
        { label: 'Request path', steps: ['Check access', 'Save the job', 'Return its ID'] },
        { label: 'Worker path', steps: ['Claim the job', 'Write the file', 'Mark it ready'] },
      ],
      boundary: { label: 'One shared job record', text: 'A retry sends the same request key. For the same account and export options, the service returns the saved job instead of starting another.' },
    },
    briefNote: 'Describe a busy interval and the operation that suffers. A request trace, the size of a typical job, or a constraint on changing the database is more useful than a target for total traffic alone.',
    shownBy: 'flavorai-api',
    seo: {
      title: 'Architecture planning and backend engineering',
      description: 'YBX Labs designs and builds multi-threaded backend systems for high concurrency: Go and Rust services, containerized deployment, security and telemetry from day one.',
    },
  },
  {
    slug: 'open-source',
    name: 'Open Source',
    short: 'Open source',
    summary: 'Open-source software adopted safely: selection, security and license audits, custom changes and long-term maintenance.',
    situation: 'A library is almost right, except for one behavior your product depends on.',
    fit: 'We compare adopting it unchanged, contributing a fix upstream and maintaining your own version, and leave you able to rebuild whichever you choose.',
    lead: 'Adopting a library also means adopting its release schedule, its dependencies and the terms on which it can be used. We help teams select, review and adapt open-source software, including deciding when to leave the upstream code alone.',
    problem: {
      heading: 'One missing behavior, three ways to live with it',
      paragraphs: [
        'A parts importer expects three fields in every row: part, bin and lot. The lot may be empty, but the third field still has to exist. The library that reads the file drops an empty field after the last comma, and the importer rejects the row.',
        'The team can wait for a release that keeps the field, work around it, or change the library. Each choice has an owner and a cost that outlasts the fix. Someone evaluates advisories against the installed version, and someone rebuilds it at the next upgrade.',
      ],
    },
    outcome: {
      heading: 'A version you can rebuild, and a reason for every change',
      paragraphs: [
        'Your team gets a decision it can defend: which release is in use, what was changed and why, and the condition under which the change can be removed. The next maintainer should be able to rebuild the version in use without reconstructing the decision from old messages.',
        'Selection, security and license review start with how the software will be used. Running a tool internally and redistributing it in a customer installation may carry different obligations. We examine the actual release, the dependencies shipped with it and the notices that need to accompany the build, and flag unclear terms for your legal reviewer.',
      ],
    },
    decision: {
      heading: 'Give a local patch an exit condition',
      paragraphs: [
        'Configuration or a small adapter can avoid the cost of maintaining a fork. But an adapter cannot recover a field that a parser has already discarded unless it reads the original input again. Look first for a supported release that preserves the field. Consider changing the source if none meets the requirement.',
        'Keep the change separate from unrelated edits and record the upstream revision it applies to. Keep the failing row beside the patch as a regression test, and retire the patch once an unmodified upstream release passes it.',
      ],
    },
    limits: {
      heading: 'A fork is a commitment, and upstream decides',
      paragraphs: [
        'A contribution upstream may reduce future work, but the project’s maintainers decide whether to take it. Until a suitable release exists, someone still needs to evaluate advisories and retest the local version.',
        'Maintenance is part of selection, too. Look at which release line receives fixes, how to build it and how much of the application depends on undocumented behavior. A custom modification does not replace the licenses on the underlying software.',
      ],
    },
    watch: {
      heading: 'What the maintainer watches',
      rows: [
        { sign: 'A new upstream release.', meaning: 'Test it without the local patch. If the regression row passes, the patch can be retired.' },
        { sign: 'A security advisory.', meaning: 'Evaluate it against the installed version, its configuration and the code paths the application uses.' },
        { sign: 'A change in how the software is distributed.', meaning: 'Running it internally and shipping it to customers may carry different obligations. Review the notices again.' },
      ],
    },
    handover: {
      heading: 'Make the next upgrade possible',
      paragraphs: [
        'For a modified dependency, the handover could name the exact release, preserve the patch and its regression file, and include build instructions and a dependency and license inventory.',
        'Where ongoing maintenance is in scope, name who watches upstream releases, who prepares a candidate build and who authorizes deployment. Testing an upstream release without the local patch is part of that work.',
      ],
    },
    example: {
      kind: 'patch',
      title: 'A regression test in one line',
      context: 'A parts importer expects three fields: part, bin and lot. The lot may be empty, but the third field still has to exist.',
      fixture: { label: 'CSV input row', text: 'A12,B3,' },
      entries: [
        { label: 'Expected result', text: 'Part A12, bin B3, empty lot. Reading just two fields fails the check.' },
        { label: 'Local change', text: 'Preserve the empty field after the last comma. Keep this row with the patch.' },
        { label: 'Retire the patch', text: 'Remove it once an unmodified upstream release passes the check and the importer accepts the row.' },
      ],
    },
    briefNote: 'Name the project and version, whether you distribute it or run it internally, and any local edits. If a patch is holding up an upgrade, describe the behavior it preserves.',
    seo: {
      title: 'Open-source strategy, auditing and maintenance',
      description: 'YBX Labs helps enterprises adopt open source safely: tool selection and integration, dependency and license auditing, custom modifications and long-term maintenance.',
    },
  },
]
