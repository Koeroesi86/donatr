import RemarkBreaks from "remark-breaks";
import RemarkGfm from "remark-gfm";
import ReactMarkdown from "react-markdown";
import type {ComponentProps, FC} from "react";
import React from "react";
import {Link} from "@mui/material";

interface OrganisationDescriptionProps {
  description: string;
}

const MarkdownLink: FC<ComponentProps<'a'>> = ({ href, children }) =>
  <Link target="_blank" href={href}>{children}</Link>;

const components = { a: MarkdownLink };

const OrganisationDescription: FC<OrganisationDescriptionProps> = ({ description }) => (
  <ReactMarkdown
    skipHtml
    unwrapDisallowed
    remarkPlugins={[RemarkBreaks, RemarkGfm]}
    components={components}
  >
    {description}
  </ReactMarkdown>
);

export default OrganisationDescription;
