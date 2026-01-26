import {
    AgrupacionPendientes,
    UsuarioContabilizacion
} from "@root/registrocpe/modules/metricas/models/metricasModel";

export function calculateDateRangeFn(range: string): [string, string] {
    const today = new Date();

    const startOfWeek = (date: Date): Date => {
        const day = date.getDay();
        return new Date(date.getFullYear(), date.getMonth(), date.getDate() - day + (day === 0 ? -6 : 1));
    };

    const startOfMonth = (date: Date): Date => new Date(date.getFullYear(), date.getMonth(), 1);

    const startOfYear = (date: Date): Date => new Date(date.getFullYear(), 0, 1);

    switch (range) {
        case 'LAST_7_DAYS':
            return [ formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7)),  formatDate(today)];
        case 'LAST_30_DAYS':
            return [ formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 30)),  formatDate(today)];
        case 'LAST_90_DAYS':
            return [ formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 90)),  formatDate(today)];
        case 'LAST_12_MONTHS':
            return [ formatDate(new Date(today.getFullYear() - 1, today.getMonth(), today.getDate())),  formatDate(today)];
        case 'THIS_WEEK': {
            const start = startOfWeek(today);
            return [ formatDate(start),  formatDate(today)];
        }
        case 'THIS_MONTH': {
            const start = startOfMonth(today);
            return [ formatDate(start), formatDate(today)];
        }
        case 'THIS_YEAR': {
            const start = startOfYear(today);
            return [ formatDate(start), formatDate(today)];
        }
        case 'LAST_WEEK': {
            const start = startOfWeek(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7));
            return [ formatDate(start), formatDate(new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6))];
        }
        case 'LAST_MONTH': {
            const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
            return [ formatDate(startOfMonth(lastMonth)),formatDate(new Date(lastMonth.getFullYear(), lastMonth.getMonth() + 1, 0))];
        }
        case 'ALL':
            return ['Sin inicio',  formatDate(today)];
        default:
            return ['', ''];
    }
}
export function  formatDate(date: Date): string  {
    const day = date.getDate();
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();
    return `${day} de ${month} del ${year} `;
};

export const  monthNames = [
    'Ene.', 'Feb.', 'Mar.', 'Abr.', 'May.', 'Jun.',
    'Jul.', 'Ago.', 'Sept.', 'Oct.', 'Nov.', 'Dic.'
];

export function calcularPorcentajeFn(valor: number, total: number):number {
    let percent = (valor / total) * 100;
    return (percent > 100) ? 100 : Number(percent.toFixed(2));
}

export function calcularDiferencia(fechaInicio: string, fechaFin: string): number {
    const inicio = new Date(fechaInicio).getTime();
    const fin = new Date(fechaFin).getTime();
    return fin - inicio;
}
export function formatearTiempo(diferencia: number): string {
    const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));
    const horas = Math.floor((diferencia % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutos = Math.floor((diferencia % (1000 * 60 * 60)) / (1000 * 60));
    return `${dias}d ${horas}h ${minutos}m`;
}


export function calcularTiempos(datos: any[]): UsuarioContabilizacion[] {
    const tiemposPorUsuario: { [key: string]: number[] } = {};

    // Calcular las diferencias de tiempo por usuario
    datos.forEach(item => {
        const diferencia = calcularDiferencia(item.fecha_recepcion, item.fecha_contabilizacion);
        if (!tiemposPorUsuario[item.usuario]) {
            tiemposPorUsuario[item.usuario] = [];
        }
        tiemposPorUsuario[item.usuario].push(diferencia);
    });

    // Crear el resultado
    const resultado: UsuarioContabilizacion[] = Object.keys(tiemposPorUsuario).map(usuario => {
        const tiempos = tiemposPorUsuario[usuario];
        const maximo = Math.max(...tiempos);
        const minimo = Math.min(...tiempos);
        const promedio = tiempos.reduce((acc, t) => acc + t, 0) / tiempos.length;

        return {
            usuario,
            tiempoMaximo: formatearTiempo(maximo),
            tiempoMinimo: formatearTiempo(minimo),
            tiempoPromedio: formatearTiempo(promedio),
            valorMaximo:maximo,
            valorMinimo:minimo,
            valorPromedio:promedio
        };
    });

    return resultado;
}
export function calcularDiferenciaTotal(fechaInicio: string, fechaFin: string): number {
    const inicio = new Date(fechaInicio).getTime();
    const fin = new Date(fechaFin).getTime();
    return fin - inicio;
}
export function calcularPromedioTotal(datos: any[]): string {
    if (datos.length === 0) return "0d 0h 0m"; // Si no hay datos, retorna 0

    // Calcular todas las diferencias
    const diferencias = datos.map(item =>
        calcularDiferenciaTotal(item.fecha_recepcion, item.fecha_contabilizacion)
    );

    // Calcular el promedio
    const promedio = diferencias.reduce((acc, t) => acc + t, 0) / diferencias.length;

    // Convertir el promedio a días, horas y minutos
    return formatearTiempo(promedio);
}


export function calcularDiferenciaEnDias(fechaInicio: string, fechaFin: string): number {
    const inicio = new Date(fechaInicio).getTime();
    const fin = new Date(fechaFin).getTime();
    return Math.floor((fin - inicio) / (1000 * 60 * 60 * 24)); // Diferencia en días
}

// Función para agrupar los datos según las diferencias
export function agruparPorPendientes(datos: any[]): AgrupacionPendientes {
    const agrupacion: AgrupacionPendientes = {
        dias7: [],
        dias14: [],
        dias21: [],
        mayor21: []
    };

    datos.forEach(item => {
        const diasDiferencia = calcularDiferenciaEnDias(item.fecha_recepcion, item.fecha_actual);

        if (diasDiferencia <= 7) {
            agrupacion.dias7.push(item);
        } else if (diasDiferencia <= 14) {
            agrupacion.dias14.push(item);
        } else if (diasDiferencia <= 21) {
            agrupacion.dias21.push(item);
        } else {
            agrupacion.mayor21.push(item);
        }
    });

    return agrupacion;
}
export function calcularMayorDiferencia(datos: any[]): any | null {
    if (datos.length === 0) return null; // Retorna null si no hay datos

    let maxDiferencia = -Infinity;
    let elementoConMayorDiferencia: any = null;

    datos.forEach(item => {
        const diasDiferencia = calcularDiferencia(item.fecha_recepcion, item.fecha_actual);
        if (diasDiferencia > maxDiferencia) {
            maxDiferencia = diasDiferencia;
            elementoConMayorDiferencia = maxDiferencia;
        }
    });

    return elementoConMayorDiferencia;
}