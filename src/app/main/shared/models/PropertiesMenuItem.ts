export interface PropertiesMenuItem{

  scrollTo: string;
  icon:string;
  title:string;
  active:boolean;
  children:PropertiesMenuItem[];
  expanded:boolean;
  route:string;
}
