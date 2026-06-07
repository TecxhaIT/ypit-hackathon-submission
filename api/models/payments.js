'use strict';
 
  const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class payments extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.grade_levels,{foreignKey:'my_class_id'})
      this.belongsTo(models.academic_calendar,{foreignKey:'acad_year_id'})
      this.belongsTo(models.schools,{foreignKey:'school_id'})
      this.belongsTo(models.marking_periods,{foreignKey:'term_id'})
      this.belongsTo(models.markingPeriodType,{foreignKey:'term_type_id'})
    }
  }
  payments.init({
    school_id: DataTypes.INTEGER,
    term_id: DataTypes.INTEGER,
    term_type_id:DataTypes.INTEGER,
    payment_type:DataTypes.STRING,
    title: DataTypes.STRING,
    amount: DataTypes.INTEGER,
    ref_no: DataTypes.STRING,
    method: DataTypes.STRING,
    my_class_id: DataTypes.INTEGER,
    description: DataTypes.STRING,
    acad_year_id: DataTypes.INTEGER,
    owner_id:DataTypes.INTEGER,
    due_date:DataTypes.DATE,
  }, {
    sequelize,
    modelName: 'payments',
    tableName: "payments"

  });
return payments;
}