'use strict';
 const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class time_table_records extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.grade_levels,{foreignKey:'my_class_id'})
      this.belongsTo(models.exams,{foreignKey:'exam_id'})
      this.hasMany(models.time_tables,{foreignKey:'ttr_id'})
      this.belongsTo(models.sections,{foreignKey:'section_id'})
    }
  }
  time_table_records.init({
    school_id: DataTypes.INTEGER,
    name: DataTypes.STRING,
    my_class_id: DataTypes.INTEGER,
    section_id:DataTypes.INTEGER,
    exam_id: DataTypes.INTEGER,
    acad_year_id: DataTypes.INTEGER,
    created_by:DataTypes.INTEGER,
    owner_id:DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'time_table_records',
    tableName: "time_table_records"

  });
return time_table_records;
}