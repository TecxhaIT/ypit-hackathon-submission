'use strict';
const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class marking_periods extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.belongsTo(models.marking_periods,{foreignKey:'parent_id'})
      this.belongsTo(models.academic_calendar,{foreignKey:'acad_year_id'})
      this.belongsTo(models.schools,{foreignKey:'school_id'})
      this.hasOne(models.mark_preferences,{foreignKey:'marking_period_id'})
      this.belongsTo(models.markingPeriodType,{foreignKey:'type_id'})
    }
  }
  marking_periods.init({
    school_id: DataTypes.INTEGER,
    acad_year_id: DataTypes.INTEGER,
    owner_id:DataTypes.INTEGER,
    mp_type: DataTypes.STRING,
    title: DataTypes.STRING,
    short_name: DataTypes.STRING,
    parent_id: DataTypes.INTEGER,
    start_date: DataTypes.DATE,
    end_date: DataTypes.DATE,
    post_start_date: DataTypes.DATE,
    post_end_date: DataTypes.DATE,
    does_grades: DataTypes.BOOLEAN,
    does_exams: DataTypes.BOOLEAN,
    does_comments: DataTypes.BOOLEAN,
    next_term_start_date:DataTypes.DATE,
    type_id: DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'marking_periods',
    tableName: "marking_periods"

  });
  return marking_periods;
  }