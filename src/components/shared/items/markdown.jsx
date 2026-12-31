import ReactMarkdown from "/src/components/common/Markdown";
import remarkBreaks from "remark-breaks";
import { styled } from "@mui/system";

const StyledMarkdownBase = styled(ReactMarkdown)({
  "& .fu-md-p, & p": {
    display: "block",
    margin: 0,
    lineHeight: 1.5,
    "& + .fu-md-p, & + p": {
      marginTop: "0.5em",
    },
  },
  "& .fu-md-ul, & .fu-md-ol, & ul, & ol": {
    display: "block",
    paddingLeft: "1.5em",
    margin: "0.5em 0",
    "&:first-child": { marginTop: 0 },
    "&:last-child": { marginBottom: 0 },
  },
  "& .fu-md-ul, & ul": { listStyle: "disc", lineHeight: 1.6 },
  "& .fu-md-ol, & ol": { listStyle: "decimal", lineHeight: 1.6 },
  "& .fu-md-li, & li": { display: "list-item", lineHeight: 1.6 },
  "& strong": { fontWeight: 600 },
  "& em": { fontStyle: "italic" },
  display: "inline",
  "&:has(> .fu-md-p, > .fu-md-ul, > .fu-md-ol, > p, > ul, > ol)": {
    display: "block",
  },
});

const defaultMarkdownComponents = {
  p: ({ node: _node, ...props }) => <span {...props} className="fu-md-p" />,
  ul: ({ node: _node, ...props }) => <span {...props} className="fu-md-ul" />,
  ol: ({ node: _node, ...props }) => <span {...props} className="fu-md-ol" />,
  li: ({ node: _node, ...props }) => <span {...props} className="fu-md-li" />,
};

export const StyledMarkdown = ({ children, ...props }) => (
  <StyledMarkdownBase
    remarkPlugins={[remarkBreaks]}
    components={{
      ...defaultMarkdownComponents,
      ...(props.components || {}),
    }}
    {...props}
  >
    {typeof children === "string" ? children.replace(/\\n/g, "\n") : children}
  </StyledMarkdownBase>
);

// eslint-disable-next-line react-refresh/only-export-components
export const md = (text) => (
  <StyledMarkdown
    allowedElements={["strong", "em", "p", "ul", "ol", "li", "br"]}
    unwrapDisallowed
  >
    {text || ""}
  </StyledMarkdown>
);
