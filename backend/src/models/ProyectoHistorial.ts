import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import type { Modelos } from './index';

// Línea de tiempo de un proyecto: una fila al crearlo, al cambiar de estado o al registrar un avance.
// El comentario lo ve el cliente cuando consulta su proyecto con el código.
export interface ProyectoHistorialAtributos {
  id: number;
  proyectoId?: number; // la agrega la relación con Proyecto
  estadoAnterior: string | null; // null en la fila inicial
  estadoNuevo: string;
  comentario: string | null;
  usuarioId?: number | null; // admin que hizo el cambio; la agrega la relación con Usuario
  readonly createdAt?: Date; // la agrega Sequelize (timestamps)
}

type HistorialCreacion = Optional<ProyectoHistorialAtributos, 'id' | 'estadoAnterior' | 'comentario'>;

export interface ProyectoHistorialInstancia
  extends Model<ProyectoHistorialAtributos, HistorialCreacion>,
    ProyectoHistorialAtributos {}

const ProyectoHistorial = sequelize.define<ProyectoHistorialInstancia>(
  'ProyectoHistorial',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    estadoAnterior: { type: DataTypes.STRING(30), allowNull: true },
    estadoNuevo: { type: DataTypes.STRING(30), allowNull: false },
    comentario: { type: DataTypes.STRING(500), allowNull: true },
  },
  { tableName: 'proyecto_historial' },
);

// Si se borra el proyecto se borra su historial; si se borra el usuario, queda sin autor
export function associate(models: Modelos): void {
  models.Proyecto.hasMany(ProyectoHistorial, {
    foreignKey: { name: 'proyectoId', allowNull: false },
    as: 'historial',
    onDelete: 'CASCADE',
  });
  ProyectoHistorial.belongsTo(models.Proyecto, { foreignKey: 'proyectoId', as: 'proyecto' });
  ProyectoHistorial.belongsTo(models.Usuario, {
    foreignKey: { name: 'usuarioId', allowNull: true },
    as: 'autor',
    onDelete: 'SET NULL',
  });
}

export default ProyectoHistorial;
