import type {FC} from "react";
import React from "react";
import {useIntl} from "react-intl";
import CategoryIcon from "@mui/icons-material/Category";
import CheckroomIcon from "@mui/icons-material/Checkroom";
import CleaningServicesIcon from "@mui/icons-material/CleaningServices";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import SoapIcon from "@mui/icons-material/Soap";
import type {NeedCategory} from "../../utils/need-categories";

export const categoryIcons: Record<NeedCategory, typeof CategoryIcon> = {
  food: RestaurantIcon,
  clothes: CheckroomIcon,
  hygiene: SoapIcon,
  cleaning: CleaningServicesIcon,
  medical: MedicalServicesIcon,
  other: CategoryIcon,
};

const NeedIcon: FC<{ category?: NeedCategory }> = ({ category }) => {
  const intl = useIntl();

  if (!category) {return <ShoppingBagIcon />;}

  const Icon = categoryIcons[category];

  return <Icon titleAccess={intl.formatMessage({ id: `need.category.${category}` })} />;
};

export default NeedIcon;
