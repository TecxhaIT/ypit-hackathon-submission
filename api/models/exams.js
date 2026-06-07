'use strict';

const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class exams extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.marking_periods,{foreignKey:'marking_period_id'})
      this.belongsTo(models.academic_calendar,{foreignKey:'acad_year_id'})
      this.belongsTo(models.schoolType,{foreignKey:'school_type_id'})
      this.belongsTo(models.markingPeriodType,{foreignKey:'marking_period_type_id'})
      this.hasMany(models.Marks,{foreignKey:'exam_id'})
      this.belongsTo(models.exams,{foreignKey:'parent_id',as:'parent'})
      this.hasMany(models.exams,{foreignKey:'parent_id',as:'children'})
    }
  }
  exams.init({
    school_id: DataTypes.INTEGER,
    name: DataTypes.STRING,
    marking_period_id: DataTypes.INTEGER,
    acad_year_id: DataTypes.INTEGER,
    owner_id:DataTypes.INTEGER,
    school_type_id:DataTypes.INTEGER,
    marking_period_type_id:DataTypes.INTEGER,
    parent_id:DataTypes.INTEGER,
    config:DataTypes.JSON
  }, {
    sequelize,
    modelName: 'exams',
    tableName: "Exams"

  });
  return exams;
  }