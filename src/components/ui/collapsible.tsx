import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";

/*
 * shadcn/ui's collapsible (ui.shadcn.com, MIT), on Base UI: a panel that a button unfolds and folds. How it is
 * set is the page's own (the `.fold` rules in src/styles).
 */

function Collapsible(props: CollapsiblePrimitive.Root.Props) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />;
}

function CollapsibleTrigger(props: CollapsiblePrimitive.Trigger.Props) {
  return <CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" {...props} />;
}

function CollapsibleContent(props: CollapsiblePrimitive.Panel.Props) {
  return <CollapsiblePrimitive.Panel data-slot="collapsible-content" {...props} />;
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
