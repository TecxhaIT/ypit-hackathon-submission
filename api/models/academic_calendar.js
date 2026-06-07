'use strict';
const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class academic_calendar extends Model {
    static associate(models) {
      // define association here
      academic_calendar.hasMany(models.classrooms,{foreignKey:'acad_year_id'})
      academic_calendar.belongsTo(models.schools,{foreignKey:'school_id'})
      this.hasMany(models.marking_periods,{foreignKey:'acad_year_id'})
      this.hasMany(models.exams,{foreignKey:'acad_year_id'})
      this.hasMany(models.calendar_events,{foreignKey:'acad_year_id'})
    }
  }
    academic_calendar.init({
      school_id: DataTypes.INTEGER,
      owner_id: DataTypes.INTEGER,
      title: DataTypes.STRING,
      start_date: DataTypes.DATE,
      end_date: DataTypes.DATE,
      active: DataTypes.BOOLEAN,
    },{
      sequelize,
      modelName: 'academic_calendar',
      tableName: 'academic_calendars'
    });
  return academic_calendar;
}