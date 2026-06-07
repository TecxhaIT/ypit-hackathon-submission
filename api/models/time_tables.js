'use strict';
 
const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class time_tables extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.time_table_records,{foreignKey:'ttr_id'})
      this.belongsTo(models.class_periods,{foreignKey:'class_period_id'})
      this.belongsTo(models.subjects,{foreignKey:'subject_id'})
    }
  }
  time_tables.init({
    ttr_id: DataTypes.INTEGER,
    subject_id: DataTypes.INTEGER,
    day_num: DataTypes.TINYINT,
    class_period_id:DataTypes.INTEGER,
    week_num:DataTypes.INTEGER,
    owner_id:DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'time_tables',
    tableName: "time_tables"

  });
return time_tables;
}