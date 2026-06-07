'use strict';
 

  const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class mark_preferences extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.marking_periods,{foreignKey:"marking_period_id"})
    }
  }
  mark_preferences.init({
    school_id: DataTypes.INTEGER,
    acad_year_id: DataTypes.INTEGER,
    marking_period_id: DataTypes.INTEGER,
    ca_final_score: DataTypes.INTEGER,
    exam_final_score: DataTypes.INTEGER,
    pass_mark:DataTypes.DECIMAL(12,2),
    show_skills: DataTypes.BOOLEAN,
    type_order: DataTypes.INTEGER,
    score_display_mode:DataTypes.STRING,
    owner_id:DataTypes.INTEGER,
    ca_breakdown:JSON,
  }, {
    sequelize,
    modelName: 'mark_preferences',
    tableName: "mark_preferences"

  });
  return mark_preferences;
  }