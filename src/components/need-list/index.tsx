import React, {FC} from "react";
import {Link, List, ListItem, ListItemIcon, ListItemText} from "@mui/material";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import {Link as RLink} from "react-router-dom";
import {FormattedMessage} from "react-intl";
import {NeedResource} from "../../types";

const NeedList: FC<{ needs: NeedResource[] }> = ({ needs }) => (
  <List sx={{ maxHeight: 400, overflow: 'auto', mb: 2 }}>
    {needs.map(need => (
      <ListItem key={`need-${need.id}`}>
        <ListItemIcon>
          <ShoppingBagIcon />
        </ListItemIcon>
        <ListItemText primary={need.name} />
        <Link to={`/locations/${need.locationId}`} component={RLink} color="inherit">
          <FormattedMessage id="page.needs.location.link" />
        </Link>
      </ListItem>
    ))}
  </List>
);

export default NeedList;
