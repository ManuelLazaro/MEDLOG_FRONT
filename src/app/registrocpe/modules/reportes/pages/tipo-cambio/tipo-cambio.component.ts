import {Component, ViewChild} from '@angular/core';
import moment from "moment-timezone";
import {ReportesQueryService} from "@root/registrocpe/modules/reportes/service/reportes-query.service";
import {FullCalendarComponent, FullCalendarModule} from "@fullcalendar/angular";
import {CalendarOptions} from "@fullcalendar/core";
import {
  PropertiesTituloPagina,
  TituloPaginaComponent
} from "@root/registrocpe/shared/components/titulo-pagina/titulo-pagina.component";
import {FormsModule} from "@angular/forms";
import {NgClass} from "@angular/common";
import dayGridPlugin from '@fullcalendar/daygrid';
import {LoadingService} from "@root/main/shared/services/loading/loading.service";
@Component({
  selector: 'app-tipo-cambio',
  standalone: true,
  imports: [FullCalendarModule, TituloPaginaComponent, FormsModule, NgClass],
  templateUrl: './tipo-cambio.component.html',
  styleUrl: './tipo-cambio.component.scss'
})
export class TipoCambioComponent {
  propiedades: PropertiesTituloPagina = {
    titulo: "Tipo de Cambio",
    e: ""
  }

  currentTtiee:string="";

  currentStatus=true;

  currentTime=moment().format('YYYY-MM-DD');

  getMonth(month:string){


    if(month=="01"){
      return "Enero";
    }
    if(month=="02"){
      return "Febrero";
    }
    if(month=="03"){
      return "Marzo";
    }
    if(month=="04"){
      return "Abril";
    }
    if(month=="05"){
      return "Mayo";
    }
    if(month=="06"){
      return "Junio";
    }
    if(month=="07"){
      return "Julio";
    }
    if(month=="08"){
      return "Agosto";
    }
    if(month=="09"){
      return "Septiembre";
    }
    if(month=="10"){
      return "Octubre";
    }
    if(month=="11"){
      return "Noviembre";
    }
    if(month=="12"){
      return "Diciembre";
    }

    return "";




  }




  setTtile(){

    const calendarApi = this.calendarComponent.getApi();








    const currentDate=moment(calendarApi.getDate(),"YYYY-MM-DD");

    const mes =currentDate.format("MM");

    const anio=currentDate.format("YYYY");

    this.currentTtiee=`${this.getMonth(mes)} ${anio}`;

  }

  valcurrent(){
    const calendarApi = this.calendarComponent.getApi();




    if(String(moment(calendarApi.getDate()).format("YYYY-MM"))==String(moment().format("YYYY-MM"))){
      this.currentStatus=true;









      this.currentStatus=true
    }else{
      this.currentStatus=false
    }

  }



  goCurrent(){

    const calendarApi = this.calendarComponent.getApi();
    calendarApi.gotoDate(this.currentTime);

    const currentDate=moment(calendarApi.getDate(),"YYYY-MM-DD");

    const mes =currentDate.format("MM");

    const anio=currentDate.format("YYYY");



    this.cargarTipoCambio(mes,anio,calendarApi);

    this.setTtile();

    this.valcurrent()

  }

  @ViewChild('calendar') calendarComponent!: FullCalendarComponent;


  events!: any[];

  calendarOptions: CalendarOptions = {
    initialView: 'dayGridMonth',
    plugins: [dayGridPlugin],
    _resize:forced => {


    },
    showNonCurrentDates:false,
    aspectRatio: 1.8,
    windowResize: () => {

    },
    titleFormat:{
      month: 'long',
      year: 'numeric',
    },
    dayHeaderFormat:{
      weekday: 'long'
    },
    views:{
      day:{
        columnFormat: 'dddd'
      }

    },

    contentHeight: 'auto',

    buttonIcons:false,
    navLinks:false,
    buttonText:{
      prev:"Antes",
      next:"Despues",
      today:"Hoy"

    },

    eventClick:arg => {



    },
    viewClassNames: 'botones',




  };

  header: any;

  constructor(private readonly  service:ReportesQueryService,private loading:LoadingService) { }

  ngOnInit(): void {



  }

  currentEvents:any[]=[];
  datesearch: any;

  currentMoneda:string="USD";


  buscar(){
    const calendarApi = this.calendarComponent.getApi();


    calendarApi.gotoDate(this.datesearch)

    const currentDate=moment(calendarApi.getDate(),"YYYY-MM-DD");

    const mes =currentDate.format("MM");

    const anio=currentDate.format("YYYY");



    this.cargarTipoCambio(mes,anio,calendarApi);


    this.setTtile();

    this.valcurrent()
  }


  goPrev() {
    const calendarApi = this.calendarComponent.getApi();


    calendarApi.prev();





    const currentDate=moment(calendarApi.getDate(),"YYYY-MM-DD");

    const mes =currentDate.format("MM");

    const anio=currentDate.format("YYYY");

    console.log(mes)
    console.log(anio)

    this.cargarTipoCambio(mes,anio,calendarApi);

    this.setTtile();

    this.valcurrent()


  }

  cargarTipoCambio(mes:any,anio:any,calendarApi:any){

    this.loading.show()

    this.service.cargarTipoCambio(String(mes),String(anio),this.currentMoneda).subscribe(
      (data:any[])=>{

        calendarApi.removeAllEvents();


        let mapsfo = data.map(value => {

          return [{



            title:"Compra :"+value.compra,
            date:value.fecha,
            allDay:true,
            color:"#2BADE0",
            id:1
          },
            {



              title:"Venta :"+value.venta,
              date:value.fecha,
              allDay:true,
              color:"#1B85B3",

              id:2
            }]


        });

        console.log(mapsfo)

        const OneLevelFlattenArray = this.myFlatFunction(mapsfo)

        calendarApi.addEventSource({
          events:OneLevelFlattenArray
        });
        calendarApi.render();
        this.loading.hide()
      },
      error => {
        this.loading.hide()
      },
      () => {
        this.loading.hide()
      }
    )
  }


  goNext(){
    const calendarApi = this.calendarComponent.getApi();

    calendarApi.next();
    const currentDate=moment(calendarApi.getDate(),"YYYY-MM-DD");

    const mes =currentDate.format("MM");

    const anio=currentDate.format("YYYY");

    this.cargarTipoCambio(mes,anio,calendarApi);

    this.setTtile();

    this.valcurrent()
  }

  ngAfterViewInit(): void {
    const calendarApi = this.calendarComponent.getApi();
    const currentDate=moment(calendarApi.getDate(),"YYYY-MM-DD");
    this.datesearch=moment(calendarApi.getDate(),"YYYY-MM-DD");

    const mes =currentDate.format("MM");

    const anio=currentDate.format("YYYY");

    this.cargarTipoCambio(mes,anio,calendarApi);



    calendarApi.setOption("locale","es")

    this.valcurrent()

    this.setTtile();






  }

  myFlatFunction(input:any){
    return input.reduce((inputArray: any, inputToFlat: any) =>{
        return inputArray.concat(Array.isArray(inputToFlat) ? this.myFlatFunction(inputToFlat) : inputToFlat );
      }
      ,[]);
  }

  cambiarMoneda() {
    const calendarApi = this.calendarComponent.getApi();








    const currentDate=moment(calendarApi.getDate(),"YYYY-MM-DD");

    const mes =currentDate.format("MM");

    const anio=currentDate.format("YYYY");



    this.cargarTipoCambio(mes,anio,calendarApi);

    this.setTtile();

    this.valcurrent()
  }
}
