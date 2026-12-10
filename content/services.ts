import type { Service } from './service-types'
import type { Provenance } from './types'

export const provenance: Provenance = {
  status: 'mixed',
  source: 'https://ybxlabs.com/services/*, /about-us, /terms-conditions and /privacy-policy',
  note:
    'The four public service scopes are carried forward. The fit summaries, engineering decisions and labeled examples are new editorial material, not client work. '
    + 'Handover examples describe possible deliverables; ownership, data use and responsibilities follow the published policies.',
}

export const services: Service[] = [
  {
    slug: 'ai-ml',
    name: 'AI and Machine Learning',
    short: 'AI and ML',
    summary: 'Context-aware AI workflows and large-scale model integrations, built on your data and operated by your team.',
    fit: 'When an answer depends on your own documents, a model alone isn’t enough. We connect it to the right sources and help your team test whether an answer is supported.',
    lead: 'A model can write a convincing reply from last year’s manual. We build AI workflows around the sources a person is allowed to see, the tools a model may use, and the evidence a reviewer needs before acting on its output.',
    scope: {
      heading: 'Scope: models, sources and tools',
      paragraphs: [
        'Our work includes connecting and routing models, retrieving information from internal collections, building agents that use approved tools, and custom model training. Start with one task. An assistant that drafts a support reply needs to read a manual; authority to change a customer record is a separate decision.',
        'A frequently revised manual belongs in a source collection that can be updated. Training may be a better fit for a stable task, such as assigning a consistent category to a ticket, if there are enough labeled examples. A fixed rule for a known status code needs neither approach.',
      ],
    },
    decisions: {
      heading: 'Trace an error to its source',
      paragraphs: [
        'Before comparing models, build a set of requests with a reviewer. Include a manual and its replacement, a useful passage the reader lacks permission to see, and a request that no document answers. Check the retrieved evidence separately from the reply. Selecting the wrong revision needs a different fix from misreading the right one.',
        'Compare response time and usage alongside answer quality. A smaller model might handle ticket labels well but struggle to reconcile two manuals. Two models can also agree on a claim that neither manual supports. Decide where the workflow should stop and hand the material to a person; your team remains responsible for verifying outputs.',
      ],
    },
    handover: {
      heading: 'Handover: a test set your team can rerun',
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
    fit: 'If a contract releases funds, the application needs to know when a transfer is final. We design and audit the contract alongside the systems that act on it.',
    lead: 'A wallet can show a transaction hash while a transfer is still pending. We design the contract, application and node services together so an operator can distinguish an approval from a change that has actually settled on the ledger.',
    scope: {
      heading: 'Scope: the contract and the systems around it',
      paragraphs: [
        'The work includes smart contract development and auditing, decentralized finance and trading systems, decentralized applications, and node deployment and maintenance. A contract sets the rules for a transfer. The application still needs to show signers what they are authorizing and reconcile the result with its own records.',
        'Choose what belongs on a public ledger by identifying the fact that independent parties need to verify. They might need to see that funds were released, but not the invoice or the name of the person who approved it. Keep records that must be corrected or erased off the public chain.',
      ],
    },
    decisions: {
      heading: 'Define when a release counts',
      paragraphs: [
        'Submission is not inclusion, and inclusion is not successful execution. On some networks even a block containing a successful release can be replaced before it becomes final. Choose the settlement rule alongside the business action it authorizes. An application can display a pending transfer without marking an invoice paid.',
        'Review the permitted signing roles and the contract’s behavior on both approved and rejected releases. At the application boundary, consider a node that is behind the network: its last known balance may be accurate for an old block. A clean review of the release rules says little about a stale node or a separate contract the application calls.',
      ],
    },
    handover: {
      heading: 'Handover: follow one transaction',
      paragraphs: [
        'An address alone is easy to misread. A deployment record can pair each address with its network and reviewed code version, and link to unresolved audit findings. For the escrow example, handover should let an operator start with an approval, find the expected release event and check whether the node reporting it is caught up.',
        'Document which roles can sign, without putting signing keys in the handover. Your team secures its credentials and private keys. Node maintenance and any service level are matters for the project agreement; the [blockchain terms](/terms-conditions) explain the limits around irreversible transactions and third-party protocols.',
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
    fit: 'When a long-running job slows down ordinary requests, the bottleneck may not be the code that looks busy. We trace the request, design the boundaries and define what operators should measure.',
    lead: 'A saturated database and a busy processor can both look like a slow request from the outside. We plan and build backends by following the request through the system: where it waits, which data it may reach and what must finish before the user gets a response.',
    scope: {
      heading: 'Scope: service boundaries through deployment',
      paragraphs: [
        'Architecture work can cover the design of concurrent services, implementation in Go or Rust, data routing and authorization, containerized deployment, vulnerability scanning and telemetry. A design for an existing system also has to account for the data already in production and the people who will operate the change.',
        'Start with one slow operation and one ordinary operation that must keep working beside it. Describe the request sizes, when bursts arrive, the resources both operations share and where access is checked. An average across the two can conceal a serious delay in one of them.',
      ],
    },
    decisions: {
      heading: 'Separate waiting from doing the work',
      paragraphs: [
        'Moving a long export into a queue lets a web request return sooner. It does not make the export cheaper to run. Save the job before acknowledging it. A worker might finish writing the file and stop before marking the job complete; decide how its replacement will recognize that file. Check access when building the export and again at download.',
        'Choose a limit on simultaneous exports that leaves room for interactive queries. Compare the age of the oldest queued job, the time workers wait for database connections and the response time for an ordinary read. Adding workers can shorten the queue, or it can move the same queue into the database.',
      ],
    },
    handover: {
      heading: 'Handover: the assumptions behind the limits',
      paragraphs: [
        'Keep the original workload beside the chosen worker limit. For the export design, the handover could pair the service map and deployment configuration with the steps to release or revert a compatible build. Record the readings that would justify changing the limit; a new operator needs more than a number in a configuration file.',
        'An acceptance exercise could restart a worker during an export, retry the original request and check that the requester can retrieve one completed file while another account cannot. A throughput or recovery target needs a workload, an environment and an acceptance test in the agreed scope.',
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
    fit: 'A dependency may be almost right, except for one behavior your product needs. We compare adopting it unchanged, contributing a fix and maintaining your own version.',
    lead: 'Adopting a library also means adopting its release schedule, its dependencies and the terms on which it can be used. We help teams select, review and adapt open-source software, including deciding when to leave the upstream code alone.',
    scope: {
      heading: 'Scope: the version you intend to ship',
      paragraphs: [
        'Selection, security and license review start with how the software will be used. Running a tool internally and redistributing it in a customer installation may carry different obligations. Examine the actual release, the dependencies shipped with it and the notices that need to accompany the build. Flag unclear terms for the team’s legal reviewer.',
        'Maintenance is part of selection, too. Look at which release line receives fixes, how to build it and how much of the application depends on undocumented behavior. A security advisory needs to be evaluated against the installed version, its configuration and the code paths the application uses.',
      ],
    },
    decisions: {
      heading: 'Give a local patch an exit condition',
      paragraphs: [
        'Configuration or a small adapter can avoid the cost of maintaining a fork. But an adapter cannot recover a field that a parser has already discarded unless it reads the original input again. Look first for a supported release that preserves the field. Consider changing the source if none meets the requirement.',
        'Keep the change separate from unrelated edits and record the upstream revision it applies to. A contribution upstream may reduce future work, but the project’s maintainers decide whether to take it. Until a suitable release exists, someone still needs to evaluate advisories and retest the local version.',
      ],
    },
    handover: {
      heading: 'Handover: make the next upgrade possible',
      paragraphs: [
        'The next maintainer should be able to rebuild the version in use without reconstructing the decision from old messages. For a modified dependency, the handover could name the exact release, preserve the patch and its regression file, and include build instructions and a dependency and license inventory.',
        'Where ongoing maintenance is in scope, name who watches upstream releases, who prepares a candidate build and who authorizes deployment. Testing an upstream release without the local patch is part of that work. A custom modification does not replace the licenses on the underlying software.',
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
