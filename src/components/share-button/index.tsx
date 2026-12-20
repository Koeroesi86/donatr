import React, {FC, useState} from "react";
import {FormattedMessage} from "react-intl";
import {Button} from "@mui/material";
import ShareIcon from "@mui/icons-material/Share";

/** Shares the address of the current page, or copies it where the browser cannot share */
const ShareButton: FC<{ title: string }> = ({ title }) => {
  const [isCopied, setIsCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;

    if (navigator.share) {
      return navigator.share({ title, url });
    }

    await navigator.clipboard.writeText(url);
    setIsCopied(true);
  };

  return (
    <Button variant="outlined" startIcon={<ShareIcon />} onClick={() => share().catch(console.error)} sx={{ minHeight: 44 }}>
      <span role="status">
        <FormattedMessage id={isCopied ? 'page.location.share.copied' : 'page.location.share'} />
      </span>
    </Button>
  );
};

export default ShareButton;
